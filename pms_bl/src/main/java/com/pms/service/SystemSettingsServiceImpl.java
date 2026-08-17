package com.pms.service;

import com.pms.dto.SystemSettingsDTO;
import com.pms.entity.SystemSettingsEntity;
import com.pms.repository.SystemSettingsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class SystemSettingsServiceImpl implements SystemSettingsService {

    @Autowired
    private SystemSettingsRepository systemSettingsRepository;

    @Override
    @Transactional
    public SystemSettingsDTO createSetting(SystemSettingsDTO settingsDTO) {
        SystemSettingsEntity entity = new SystemSettingsEntity();
        entity.setTenantId(settingsDTO.getTenantId());
        entity.setSettingKey(settingsDTO.getSettingKey());
        entity.setSettingValue(settingsDTO.getSettingValue());
        entity.setSettingType(SystemSettingsEntity.SettingType.valueOf(settingsDTO.getSettingType()));
        entity.setDescription(settingsDTO.getDescription());
        entity.setUpdatedAt(LocalDateTime.now());
        
        SystemSettingsEntity saved = systemSettingsRepository.save(entity);
        return toDTO(saved);
    }

    @Override
    @Transactional
    public SystemSettingsDTO updateSetting(Long id, SystemSettingsDTO settingsDTO) {
        SystemSettingsEntity entity = systemSettingsRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("System Setting not found"));
        
        entity.setSettingValue(settingsDTO.getSettingValue());
        entity.setDescription(settingsDTO.getDescription());
        entity.setUpdatedAt(LocalDateTime.now());
        
        SystemSettingsEntity saved = systemSettingsRepository.save(entity);
        return toDTO(saved);
    }

    @Override
    public SystemSettingsDTO getById(Long id) {
        SystemSettingsEntity entity = systemSettingsRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("System Setting not found"));
        return toDTO(entity);
    }

    @Override
    public SystemSettingsDTO getByKey(String settingKey) {
        SystemSettingsEntity entity = systemSettingsRepository.findBySettingKey(settingKey)
            .orElseThrow(() -> new RuntimeException("System Setting not found"));
        return toDTO(entity);
    }

    @Override
    public List<SystemSettingsDTO> getByTenant(Long tenantId) {
        return systemSettingsRepository.findByTenantId(tenantId)
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    public List<SystemSettingsDTO> getAll() {
        return systemSettingsRepository.findAll()
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteSetting(Long id) {
        systemSettingsRepository.deleteById(id);
    }

    private SystemSettingsDTO toDTO(SystemSettingsEntity entity) {
        SystemSettingsDTO dto = new SystemSettingsDTO();
        dto.setId(entity.getId());
        dto.setTenantId(entity.getTenantId());
        dto.setSettingKey(entity.getSettingKey());
        dto.setSettingValue(entity.getSettingValue());
        dto.setSettingType(entity.getSettingType().toString());
        dto.setDescription(entity.getDescription());
        dto.setUpdatedAt(entity.getUpdatedAt());
        return dto;
    }
}
