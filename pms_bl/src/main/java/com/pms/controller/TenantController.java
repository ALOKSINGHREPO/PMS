package com.pms.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.pms.dto.TenantDetailsDTO;
import com.pms.service.TenantService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import java.util.List;

@Slf4j
@RestController
@Tag(name = "Tenant Details", description = "To handle the tenant related operation")
@RequestMapping("/api/tenant")
public class TenantController {

	@Autowired
    private  TenantService tenantService;

	// -------------------- Create tenant --------------------
    @PostMapping
    @Operation(summary = "To create a new tenant", tags = {"Tenant Details"})
    public TenantDetailsDTO createTenant(@RequestBody TenantDetailsDTO tenant) {
        return tenantService.createTenant(tenant);
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update tenant details", tags = {"Tenant Details"})
    public TenantDetailsDTO updateTenant(@PathVariable Long id, @RequestBody TenantDetailsDTO tenant) {
        return tenantService.updateTenant(id, tenant);
    }

    @PutMapping("/{id}/soft-delete")
    @Operation(summary = "Soft delete of the  tenant", tags = {"Tenant Details"})
    public void softDeleteTenant(@PathVariable Long id) {
        tenantService.softDeleteTenant(id);
    }

    @GetMapping("/getAllTenant")
    @Operation(summary = "To get all active tenant", tags = {"Tenant Details"})
    public List<TenantDetailsDTO> getAllActiveTenants() {
        return tenantService.getAllActiveTenants();
    }

    @GetMapping("/{id}")
    @Operation(summary = "To tenant by id ", tags = {"Tenant Details"})
    public TenantDetailsDTO getTenantById(@PathVariable Long id) {
        return tenantService.getTenantById(id);
    }
}
