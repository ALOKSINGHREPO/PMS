package com.pms.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pms.entity.MenuItemEntity;
import com.pms.repository.MenuItemRepository;
import java.util.List;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class MenuService {

    @Autowired
    private MenuItemRepository menuItemRepository;

    public List<MenuItemEntity> getMenuTree() {
        return buildMenuTree(menuItemRepository.findAll());
    }

    public List<MenuItemEntity> getMenuTreeByRole(String role) {
        return filterMenusByRole(getMenuTree(), role);
    }

    private List<MenuItemEntity> buildMenuTree(List<MenuItemEntity> allMenus) {
        allMenus.sort((a, b) -> {
            int aOrder = a.getSortOrder() != null ? a.getSortOrder() : a.getId();
            int bOrder = b.getSortOrder() != null ? b.getSortOrder() : b.getId();
            int orderCompare = Integer.compare(aOrder, bOrder);
            return orderCompare != 0 ? orderCompare : Integer.compare(a.getId(), b.getId());
        });
        Map<String, MenuItemEntity> menuMap = allMenus.stream()
                .collect(Collectors.toMap(MenuItemEntity::getMenu_id, m -> m, (a, b) -> a));
        // Start with fresh children lists so we don't duplicate any already-loaded JPA children
        allMenus.forEach(menu -> menu.setChildren(new ArrayList<>()));
        List<MenuItemEntity> roots = new ArrayList<>();
        for (MenuItemEntity menu : allMenus) {
            if (menu.getParent() == null) {
                roots.add(menu);
            } else {
                MenuItemEntity parent = menuMap.get(menu.getParent().getMenu_id());
                if (parent != null) {
                    parent.getChildren().add(menu);
                }
            }
        }
        return roots;
    }

    private List<MenuItemEntity> filterMenusByRole(List<MenuItemEntity> menus, String role) {
        if (menus == null || menus.isEmpty()) {
            return new ArrayList<>();
        }

        return menus.stream()
            .filter(menu -> hasAccess(menu, role))
            .map(menu -> {
                MenuItemEntity filteredMenu = new MenuItemEntity();
                filteredMenu.setMenu_id(menu.getMenu_id());
                filteredMenu.setName(menu.getName());
                filteredMenu.setTitle(menu.getTitle());
                filteredMenu.setCaption(menu.getCaption());
                filteredMenu.setType(menu.getType());
                filteredMenu.setIcon(menu.getIcon());
                filteredMenu.setUrl(menu.getUrl());
                filteredMenu.setTarget(menu.getTarget());
                filteredMenu.setExternal(menu.getExternal());
                filteredMenu.setDisabled(menu.getDisabled());
                filteredMenu.setSortOrder(menu.getSortOrder());

                // Recursively filter children
                if (menu.getChildren() != null && !menu.getChildren().isEmpty()) {
                    filteredMenu.setChildren(filterMenusByRole(menu.getChildren(), role));
                }
                
                return filteredMenu;
            })
            .collect(Collectors.toList());
    }

    private boolean hasAccess(MenuItemEntity menu, String role) {
        // If no roles specified, allow access to all
        if (menu.getRoles() == null || menu.getRoles().isEmpty()) {
            return true;
        }
        
        // Check if user's role is in the allowed roles
        String[] allowedRoles = menu.getRoles().split(",");
        return Arrays.asList(allowedRoles).contains(role);
    }
}
