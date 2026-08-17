package com.pms.repository;

import com.pms.entity.RolePermissionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RolePermissionRepository extends JpaRepository<RolePermissionEntity, Long> {
    
    List<RolePermissionEntity> findByRoleId(Long roleId);
    
    void deleteByRoleId(Long roleId);
}
