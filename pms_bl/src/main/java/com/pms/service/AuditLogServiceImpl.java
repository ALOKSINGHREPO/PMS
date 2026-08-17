package com.pms.service;

import com.pms.dto.AuditLogDTO;
import com.pms.entity.AuditLogEntity;
import com.pms.repository.AuditLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuditLogServiceImpl implements AuditLogService {

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Override
    @Transactional
    public AuditLogDTO createLog(AuditLogDTO auditLogDTO) {
        AuditLogEntity entity = new AuditLogEntity();
        entity.setUserId(auditLogDTO.getUserId());
        entity.setAction(auditLogDTO.getAction());
        entity.setTableName(auditLogDTO.getTableName());
        entity.setRecordId(auditLogDTO.getRecordId());
        entity.setOldValue(auditLogDTO.getOldValue());
        entity.setNewValue(auditLogDTO.getNewValue());
        entity.setIpAddress(auditLogDTO.getIpAddress());
        entity.setCreatedAt(LocalDateTime.now());
        
        AuditLogEntity saved = auditLogRepository.save(entity);
        return toDTO(saved);
    }

    @Override
    public AuditLogDTO getById(Long id) {
        AuditLogEntity entity = auditLogRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Audit Log not found"));
        return toDTO(entity);
    }

    @Override
    public List<AuditLogDTO> getByUser(Long userId) {
        return auditLogRepository.findByUserId(userId)
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    public List<AuditLogDTO> getByTable(String tableName) {
        return auditLogRepository.findByTableName(tableName)
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    public List<AuditLogDTO> getByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return auditLogRepository.findByCreatedAtBetween(startDate, endDate)
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    public List<AuditLogDTO> getAll() {
        return auditLogRepository.findAll()
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    private AuditLogDTO toDTO(AuditLogEntity entity) {
        AuditLogDTO dto = new AuditLogDTO();
        dto.setId(entity.getId());
        dto.setUserId(entity.getUserId());
        dto.setAction(entity.getAction());
        dto.setTableName(entity.getTableName());
        dto.setRecordId(entity.getRecordId());
        dto.setOldValue(entity.getOldValue());
        dto.setNewValue(entity.getNewValue());
        dto.setIpAddress(entity.getIpAddress());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }
}
