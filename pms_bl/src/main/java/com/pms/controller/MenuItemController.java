package com.pms.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pms.entity.MenuItemEntity;
import com.pms.repository.MenuItemRepository;
import com.pms.service.MenuService;

import java.util.List;

@RestController
@RequestMapping("/api/menu-items")
public class MenuItemController {

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private MenuService menuService;

    @GetMapping
    public List<MenuItemEntity> getAllMenuItems() {
        // Return only root items with nested children. Returning every row here
        // caused child menu items to appear both at the root and under their parent.
        return menuService.getMenuTree();
    }

    @GetMapping("/{id}")
    public ResponseEntity<MenuItemEntity> getMenuItemById(@PathVariable String id) {
        return menuItemRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public MenuItemEntity createMenuItem(@RequestBody MenuItemEntity menuItem) {
        return menuItemRepository.save(menuItem);
    }

    @PutMapping("/{id}")
    public ResponseEntity<MenuItemEntity> updateMenuItem(@PathVariable String id, @RequestBody MenuItemEntity menuItem) {
        return menuItemRepository.findById(id)
                .map(existing -> {
                    existing.setName(menuItem.getName());
                    existing.setTitle(menuItem.getTitle());
                    existing.setCaption(menuItem.getCaption());
                    existing.setType(menuItem.getType());
                    existing.setIcon(menuItem.getIcon());
                    existing.setUrl(menuItem.getUrl());
                    existing.setTarget(menuItem.getTarget());
                    existing.setExternal(menuItem.getExternal());
                    existing.setDisabled(menuItem.getDisabled());
                    existing.setRoles(menuItem.getRoles());
                    existing.setSortOrder(menuItem.getSortOrder());
                    // Don't update parent or children relationships to avoid circular reference issues
                    return ResponseEntity.ok(menuItemRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMenuItem(@PathVariable String id) {
        if (menuItemRepository.existsById(id)) {
            menuItemRepository.deleteById(id);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
}
