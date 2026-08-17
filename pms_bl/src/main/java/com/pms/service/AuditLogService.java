package com.pms.service;

import com.pms.dto.AuditLogDTO;
import java.time.LocalDateTime;
import java.util.List;

public interface AuditLogService {
    
    AuditLogDTO createLog(AuditLogDTO auditLogDTO);
    
    AuditLogDTO getById(Long id);
    
    List<AuditLogDTO> getByUser(Long userId);
    
    List<AuditLogDTO> getByTable(String tableName);
    
    List<AuditLogDTO> getByDateRange(LocalDateTime startDate, LocalDateTime endDate);
    
    List<AuditLogDTO> getAll();
}
