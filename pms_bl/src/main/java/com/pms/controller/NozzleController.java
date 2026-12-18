package com.pms.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pms.entity.NozzleEntity;
import com.pms.repository.NozzleRepository;
import com.pms.service.AuthService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.List;
import java.util.Optional;
import javax.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/nozzle")
@Tag(name = "Nozzle", description = "API for managing fuel nozzles")
public class NozzleController {

    @Autowired
    private NozzleRepository nozzleRepository;

    @Autowired
    private AuthService authService;

    @Operation(summary = "Get all nozzles (filtered by tenant and branch for non-admin)")
    @GetMapping
    public List<NozzleEntity> getAll(HttpServletRequest request, @RequestParam(required = false) Long branchId) {
        try {
            String authHeader = request.getHeader("Authorization");
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                var currentUser = authService.getUserByToken(token);
                if (currentUser != null && currentUser.getRole() != null && 
                    !currentUser.getRole().equals("ADMIN")) {
                    // Filter by tenant for non-admin users
                    Long tenantId = currentUser.getTenantId();
                    if (tenantId != null) {
                        var nozzles = nozzleRepository.findAll().stream()
                            .filter(nozzle -> tenantId.equals(nozzle.getTenantId()));
                        // Further filter by branch if provided
                        if (branchId != null) {
                            nozzles = nozzles.filter(nozzle -> branchId.equals(nozzle.getBranchId()));
                        }
                        return nozzles.toList();
                    }
                }
            }
            // Admin or no token - return all nozzles, or filter by branch if provided
            if (branchId != null) {
                return nozzleRepository.findAll().stream()
                    .filter(nozzle -> branchId.equals(nozzle.getBranchId()))
                    .toList();
            }
            return nozzleRepository.findAll();
        } catch (Exception e) {
            return nozzleRepository.findAll();
        }
    }

    @Operation(summary = "Get nozzle by ID")
    @GetMapping("/{id}")
    public ResponseEntity<NozzleEntity> getById(@PathVariable Long id) {
        Optional<NozzleEntity> nozzle = nozzleRepository.findById(id);
        return nozzle.map(ResponseEntity::ok)
                        .orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Create a new nozzle")
    @PostMapping("/{tenantId}/{branchId}")
    public NozzleEntity create(@PathVariable Long tenantId, @PathVariable Long branchId, @RequestBody NozzleEntity nozzle) {
        nozzle.setTenantId(tenantId);
        nozzle.setBranchId(branchId);
        return nozzleRepository.save(nozzle);
    }

    @Operation(summary = "Update a nozzle by ID")
    @PutMapping("/{tenantId}/{branchId}/{id}")
    public ResponseEntity<NozzleEntity> update(@PathVariable Long tenantId, @PathVariable Long branchId, @PathVariable Long id, @RequestBody NozzleEntity updatedNozzle) {
        return nozzleRepository.findById(id)
                .map(existing -> {
                    existing.setNozzleNumber(updatedNozzle.getNozzleNumber());
                    existing.setNozzleName(updatedNozzle.getNozzleName());
                    existing.setDispenserId(updatedNozzle.getDispenserId());
                    existing.setTankId(updatedNozzle.getTankId());
                    existing.setFuelType(updatedNozzle.getFuelType());
                    existing.setStatus(updatedNozzle.getStatus());
                    existing.setFlowRate(updatedNozzle.getFlowRate());
                    existing.setCalibrationDate(updatedNozzle.getCalibrationDate());
                    existing.setLastServiceDate(updatedNozzle.getLastServiceDate());
                    existing.setTenantId(tenantId);
                    existing.setBranchId(branchId);
                    existing.setAssignedStaffId(updatedNozzle.getAssignedStaffId());
                    return ResponseEntity.ok(nozzleRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Assign staff to nozzle")
    @PutMapping("/{id}/assign-staff")
    public ResponseEntity<NozzleEntity> assignStaff(@PathVariable Long id, @RequestBody java.util.Map<String, Long> request) {
        return nozzleRepository.findById(id)
                .map(existing -> {
                    existing.setAssignedStaffId(request.get("staffId"));
                    return ResponseEntity.ok(nozzleRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Remove staff assignment from nozzle")
    @PutMapping("/{id}/remove-staff")
    public ResponseEntity<NozzleEntity> removeStaff(@PathVariable Long id) {
        return nozzleRepository.findById(id)
                .map(existing -> {
                    existing.setAssignedStaffId(null);
                    return ResponseEntity.ok(nozzleRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Delete a nozzle by ID")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (nozzleRepository.existsById(id)) {
            nozzleRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
