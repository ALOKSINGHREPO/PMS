package com.pms.controller;

import com.pms.dto.DailyReadingDTO;
import com.pms.entity.DailyReadingEntity;
import com.pms.service.DailyReadingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/daily-reading")
@Tag(name = "Daily Reading", description = "API for managing daily meter readings")
public class DailyReadingController {

    @Autowired
    private DailyReadingService dailyReadingService;

    @Operation(summary = "Get all daily readings for tenant and branch")
    @GetMapping("/{tenantId}/{branchId}")
    public List<DailyReadingDTO> getAll(
            @PathVariable Long tenantId,
            @PathVariable Long branchId) {
        return dailyReadingService.getAllDailyReadings(tenantId, branchId)
                .stream()
                .map(dailyReadingService::convertToDTO)
                .collect(Collectors.toList());
    }

    @Operation(summary = "Get daily readings by date")
    @GetMapping("/{tenantId}/{branchId}/date/{date}")
    public List<DailyReadingDTO> getByDate(
            @PathVariable Long tenantId,
            @PathVariable Long branchId,
            @PathVariable String date) {
        LocalDate readingDate = LocalDate.parse(date);
        return dailyReadingService.getDailyReadingsByDate(tenantId, branchId, readingDate)
                .stream()
                .map(dailyReadingService::convertToDTO)
                .collect(Collectors.toList());
    }

    @Operation(summary = "Get daily reading by ID")
    @GetMapping("/{id}")
    public ResponseEntity<DailyReadingDTO> getById(@PathVariable Long id) {
        DailyReadingEntity entity = dailyReadingService.getDailyReadingById(id);
        return ResponseEntity.ok(dailyReadingService.convertToDTO(entity));
    }

    @Operation(summary = "Create a new daily reading")
    @PostMapping("/{tenantId}/{branchId}")
    public DailyReadingDTO create(
            @PathVariable Long tenantId,
            @PathVariable Long branchId,
            @RequestBody DailyReadingEntity dailyReading) {
        dailyReading.setTenantId(tenantId);
        dailyReading.setBranchId(branchId);
        return dailyReadingService.convertToDTO(dailyReadingService.createDailyReading(dailyReading));
    }

    @Operation(summary = "Update a daily reading by ID")
    @PutMapping("/{tenantId}/{branchId}/{id}")
    public ResponseEntity<DailyReadingDTO> update(
            @PathVariable Long tenantId,
            @PathVariable Long branchId,
            @PathVariable Long id,
            @RequestBody DailyReadingEntity updatedReading) {
        updatedReading.setTenantId(tenantId);
        updatedReading.setBranchId(branchId);
        DailyReadingEntity entity = dailyReadingService.updateDailyReading(id, updatedReading);
        return ResponseEntity.ok(dailyReadingService.convertToDTO(entity));
    }

    @Operation(summary = "Delete a daily reading by ID")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        dailyReadingService.deleteDailyReading(id);
        return ResponseEntity.ok().build();
    }

    @Operation(summary = "Get daily sales report for a date")
    @GetMapping("/{tenantId}/{branchId}/report/{date}")
    public List<DailyReadingDTO> getDailySalesReport(
            @PathVariable Long tenantId,
            @PathVariable Long branchId,
            @PathVariable String date) {
        LocalDate readingDate = LocalDate.parse(date);
        return dailyReadingService.getDailyReadingsByDate(tenantId, branchId, readingDate)
                .stream()
                .filter(r -> r.getClosingReading() != null && r.getOpeningReading() != null)
                .map(dailyReadingService::convertToDTO)
                .collect(Collectors.toList());
    }
}
