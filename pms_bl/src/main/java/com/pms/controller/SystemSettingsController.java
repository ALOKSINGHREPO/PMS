package com.pms.controller;

import com.pms.dto.SystemSettingsDTO;
import com.pms.service.SystemSettingsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(name = "System Settings", description = "System configuration management")
@RequestMapping("/api/system-settings")
public class SystemSettingsController {

    @Autowired
    private SystemSettingsService systemSettingsService;

    @Operation(summary = "Create new setting")
    @PostMapping
    public ResponseEntity<SystemSettingsDTO> createSetting(@RequestBody SystemSettingsDTO settingsDTO) {
        return ResponseEntity.ok(systemSettingsService.createSetting(settingsDTO));
    }

    @Operation(summary = "Update setting")
    @PutMapping("/{id}")
    public ResponseEntity<SystemSettingsDTO> updateSetting(
            @PathVariable Long id, 
            @RequestBody SystemSettingsDTO settingsDTO) {
        return ResponseEntity.ok(systemSettingsService.updateSetting(id, settingsDTO));
    }

    @Operation(summary = "Get setting by ID")
    @GetMapping("/{id}")
    public ResponseEntity<SystemSettingsDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(systemSettingsService.getById(id));
    }

    @Operation(summary = "Get setting by key")
    @GetMapping("/key/{settingKey}")
    public ResponseEntity<SystemSettingsDTO> getByKey(@PathVariable String settingKey) {
        return ResponseEntity.ok(systemSettingsService.getByKey(settingKey));
    }

    @Operation(summary = "Get all settings")
    @GetMapping
    public ResponseEntity<List<SystemSettingsDTO>> getAll() {
        return ResponseEntity.ok(systemSettingsService.getAll());
    }

    @Operation(summary = "Get settings by tenant")
    @GetMapping("/tenant/{tenantId}")
    public ResponseEntity<List<SystemSettingsDTO>> getByTenant(@PathVariable Long tenantId) {
        return ResponseEntity.ok(systemSettingsService.getByTenant(tenantId));
    }

    @Operation(summary = "Delete setting")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteSetting(@PathVariable Long id) {
        systemSettingsService.deleteSetting(id);
        return ResponseEntity.ok().build();
    }
}
