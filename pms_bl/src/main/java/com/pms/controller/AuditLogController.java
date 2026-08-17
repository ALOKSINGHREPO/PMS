package com.pms.controller;

import com.pms.dto.AuditLogDTO;
import com.pms.service.AuditLogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@Tag(name = "Audit Log", description = "System activity logging and tracking")
@RequestMapping("/api/audit-log")
public class AuditLogController {

    @Autowired
    private AuditLogService auditLogService;

    @Operation(summary = "Create audit log entry")
    @PostMapping
    public ResponseEntity<AuditLogDTO> createLog(@RequestBody AuditLogDTO auditLogDTO) {
        return ResponseEntity.ok(auditLogService.createLog(auditLogDTO));
    }

    @Operation(summary = "Get log by ID")
    @GetMapping("/{id}")
    public ResponseEntity<AuditLogDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(auditLogService.getById(id));
    }

    @Operation(summary = "Get all logs")
    @GetMapping
    public ResponseEntity<List<AuditLogDTO>> getAll() {
        return ResponseEntity.ok(auditLogService.getAll());
    }

    @Operation(summary = "Get logs by user")
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<AuditLogDTO>> getByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(auditLogService.getByUser(userId));
    }

    @Operation(summary = "Get logs by table")
    @GetMapping("/table/{tableName}")
    public ResponseEntity<List<AuditLogDTO>> getByTable(@PathVariable String tableName) {
        return ResponseEntity.ok(auditLogService.getByTable(tableName));
    }

    @Operation(summary = "Get logs by date range")
    @GetMapping("/range")
    public ResponseEntity<List<AuditLogDTO>> getByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        return ResponseEntity.ok(auditLogService.getByDateRange(startDate, endDate));
    }
}
