package com.pms.repository;

import com.pms.entity.RoleMasterEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RoleMasterRepository extends JpaRepository<RoleMasterEntity, Long> {
    
    List<RoleMasterEntity> findByIsActiveTrue();
    
    boolean existsByName(String name);
    
    Optional<RoleMasterEntity> findByName(String name);
}
