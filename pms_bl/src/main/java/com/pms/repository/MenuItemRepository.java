package com.pms.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.pms.entity.MenuItemEntity;
import java.util.List;

public interface MenuItemRepository extends JpaRepository<MenuItemEntity, String> {
    List<MenuItemEntity> findByParentIsNull();  // For top-level items (e.g., navigation, pages, etc.)
}
