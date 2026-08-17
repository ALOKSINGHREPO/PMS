package com.pms.repository;

import com.pms.entity.PermissionMasterEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PermissionMasterRepository extends JpaRepository<PermissionMasterEntity, Long> {
    
    List<PermissionMasterEntity> findByIsActiveTrue();
    
    List<PermissionMasterEntity> findByModule(String module);
    
    boolean existsByName(String name);
}
