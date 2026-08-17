package com.pms.repository;

import com.pms.entity.SystemSettingsEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SystemSettingsRepository extends JpaRepository<SystemSettingsEntity, Long> {
    
    Optional<SystemSettingsEntity> findBySettingKey(String settingKey);
    
    List<SystemSettingsEntity> findByTenantId(Long tenantId);
    
    Optional<SystemSettingsEntity> findByTenantIdAndSettingKey(Long tenantId, String settingKey);
}
