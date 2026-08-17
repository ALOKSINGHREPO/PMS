package com.pms.repository;

import com.pms.entity.UserMasterEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserMasterRepository extends JpaRepository<UserMasterEntity, Long> {
    
    Optional<UserMasterEntity> findByUsername(String username);
    
    Optional<UserMasterEntity> findByEmail(String email);
    
    boolean existsByUsername(String username);
    
    boolean existsByEmail(String email);
    
    Optional<UserMasterEntity> findByUsernameAndPassword(String username, String password);
    
    @Query("SELECT u FROM UserMasterEntity u WHERE u.tenant.id = :tenantId")
    List<UserMasterEntity> findByTenantId(@Param("tenantId") Long tenantId);
}
