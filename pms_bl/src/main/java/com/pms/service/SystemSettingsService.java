package com.pms.service;

import com.pms.dto.SystemSettingsDTO;
import java.util.List;

public interface SystemSettingsService {
    
    SystemSettingsDTO createSetting(SystemSettingsDTO settingsDTO);
    
    SystemSettingsDTO updateSetting(Long id, SystemSettingsDTO settingsDTO);
    
    SystemSettingsDTO getById(Long id);
    
    SystemSettingsDTO getByKey(String settingKey);
    
    List<SystemSettingsDTO> getByTenant(Long tenantId);
    
    List<SystemSettingsDTO> getAll();
    
    void deleteSetting(Long id);
}
