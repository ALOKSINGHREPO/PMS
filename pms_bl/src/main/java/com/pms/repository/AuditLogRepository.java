package com.pms.repository;

import com.pms.entity.AuditLogEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLogEntity, Long> {
    
    List<AuditLogEntity> findByUserId(Long userId);
    
    List<AuditLogEntity> findByTableName(String tableName);
    
    List<AuditLogEntity> findByAction(String action);
    
    List<AuditLogEntity> findByCreatedAtBetween(LocalDateTime startDate, LocalDateTime endDate);
    
    List<AuditLogEntity> findByTableNameAndRecordId(String tableName, Long recordId);
}
