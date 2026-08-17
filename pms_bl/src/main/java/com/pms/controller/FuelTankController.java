package com.pms.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pms.dto.FuelTankDTO;
import com.pms.entity.FuelTankEntity;
import com.pms.entity.FuelTypeEntity;
import com.pms.entity.TankTransactionEntity;
import com.pms.repository.FuelTankRepository;
import com.pms.repository.FuelTypeRepository;
import com.pms.service.FuelTankService;
import com.pms.service.AuthService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.List;
import java.util.Optional;
import java.math.BigDecimal;
import javax.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/tank")
@Tag(name = "Fuel Tank", description = "API for managing fuel tanks")
public class FuelTankController {

    @Autowired
    private FuelTankRepository fuelTankRepository;

    @Autowired
    private FuelTypeRepository fuelTypeRepository;

    @Autowired
    private FuelTankService fuelTankService;

    @Autowired
    private AuthService authService;

    @Operation(summary = "Get all fuel tanks (filtered by tenant and branch for non-admin)")
    @GetMapping
    public List<FuelTankEntity> getAll(HttpServletRequest request, @RequestParam(required = false) Long branchId) {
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
                        var tanks = fuelTankRepository.findAll().stream()
                            .filter(tank -> tenantId.equals(tank.getTenantId()));
                        // Further filter by branch if provided
                        if (branchId != null) {
                            tanks = tanks.filter(tank -> branchId.equals(tank.getBranchId()));
                        }
                        return tanks.toList();
                    }
                }
            }
            // Admin or no token - return all tanks, or filter by branch if provided
            if (branchId != null) {
                return fuelTankRepository.findAll().stream()
                    .filter(tank -> branchId.equals(tank.getBranchId()))
                    .toList();
            }
            return fuelTankRepository.findAll();
        } catch (Exception e) {
            return fuelTankRepository.findAll();
        }
    }

    @Operation(summary = "Get fuel tank by ID")
    @GetMapping("/{id}")
    public ResponseEntity<FuelTankEntity> getById(@PathVariable Long id) {
        Optional<FuelTankEntity> tank = fuelTankRepository.findById(id);
        return tank.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Get tanks by tenant and branch")
    @GetMapping("/tenant/{tenantId}/branch/{branchId}")
    public List<FuelTankEntity> getByTenantAndBranch(
            @PathVariable Long tenantId,
            @PathVariable Long branchId) {
        return fuelTankService.findByTenantIdAndBranchId(tenantId, branchId);
    }

    @Operation(summary = "Create a new fuel tank")
    @PostMapping
    public ResponseEntity<?> create(@RequestBody FuelTankDTO tankDTO) {
        String validationError = validateLevels(tankDTO.getCapacity(), tankDTO.getCurrentLevel(), tankDTO.getMinimumLevel());
        if (validationError != null) {
            return ResponseEntity.badRequest().body(validationError);
        }
        FuelTankEntity tank = new FuelTankEntity();
        tank.setTankName(tankDTO.getTankNumber() != null ? tankDTO.getTankNumber() : "");
        tank.setCapacity(tankDTO.getCapacity() != null ? tankDTO.getCapacity().doubleValue() : 0.0);
        tank.setCurrentLevel(tankDTO.getCurrentLevel() != null ? tankDTO.getCurrentLevel() : java.math.BigDecimal.ZERO);
        tank.setMinimumLevel(tankDTO.getMinimumLevel() != null ? tankDTO.getMinimumLevel() : BigDecimal.ZERO);
        tank.setIsActive(tankDTO.getStatus() != null && tankDTO.getStatus().equals("ACTIVE"));
        tank.setTenantId(tankDTO.getTenantId());
        tank.setBranchId(tankDTO.getBranchId());
        
        // Set fuel type entity if fuelTypeId is provided
        if (tankDTO.getFuelTypeId() != null) {
            FuelTypeEntity fuelType = fuelTypeRepository.findById(tankDTO.getFuelTypeId()).orElse(null);
            tank.setFuelType(fuelType);
        }
        
        return ResponseEntity.ok(fuelTankRepository.save(tank));
    }

    @Operation(summary = "Update a fuel tank by ID")
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody FuelTankDTO tankDTO) {
        return fuelTankRepository.findById(id)
                .map(existing -> {
                    Double capacity = tankDTO.getCapacity() != null ? tankDTO.getCapacity().doubleValue() : existing.getCapacity();
                    BigDecimal currentLevel = tankDTO.getCurrentLevel() != null ? tankDTO.getCurrentLevel() : existing.getCurrentLevel();
                    BigDecimal minimumLevel = tankDTO.getMinimumLevel() != null ? tankDTO.getMinimumLevel() : existing.getMinimumLevel();
                    String validationError = validateLevels(
                        capacity == null ? null : BigDecimal.valueOf(capacity), currentLevel, minimumLevel);
                    if (validationError != null) {
                        return ResponseEntity.badRequest().body(validationError);
                    }
                    existing.setTankName(tankDTO.getTankNumber() != null ? tankDTO.getTankNumber() : existing.getTankName());
                    existing.setCapacity(capacity);
                    existing.setCurrentLevel(currentLevel);
                    existing.setMinimumLevel(minimumLevel);
                    existing.setIsActive(tankDTO.getStatus() != null && tankDTO.getStatus().equals("ACTIVE"));
                    existing.setTenantId(tankDTO.getTenantId() != null ? tankDTO.getTenantId() : existing.getTenantId());
                    existing.setBranchId(tankDTO.getBranchId() != null ? tankDTO.getBranchId() : existing.getBranchId());
                    
                    // Update fuel type entity if fuelTypeId is provided
                    if (tankDTO.getFuelTypeId() != null) {
                        FuelTypeEntity fuelType = fuelTypeRepository.findById(tankDTO.getFuelTypeId()).orElse(null);
                        existing.setFuelType(fuelType);
                    }
                    
                    return ResponseEntity.ok(fuelTankRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    private String validateLevels(BigDecimal capacity, BigDecimal currentLevel, BigDecimal minimumLevel) {
        if (capacity == null || capacity.compareTo(BigDecimal.ZERO) <= 0) {
            return "Tank capacity must be greater than zero.";
        }
        if (currentLevel != null && (currentLevel.compareTo(BigDecimal.ZERO) < 0 || currentLevel.compareTo(capacity) > 0)) {
            return "Current level must be between zero and the tank capacity.";
        }
        if (minimumLevel != null && (minimumLevel.compareTo(BigDecimal.ZERO) < 0 || minimumLevel.compareTo(capacity) > 0)) {
            return "Minimum level must be between zero and the tank capacity.";
        }
        return null;
    }

    @Operation(summary = "Delete a fuel tank by ID")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (fuelTankRepository.existsById(id)) {
            fuelTankRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    @Operation(summary = "Add tank transaction")
    @PostMapping("/transaction")
    public TankTransactionEntity addTransaction(@RequestBody TankTransactionEntity transaction) {
        return fuelTankService.addTransaction(transaction);
    }

    @Operation(summary = "Get dry tanks (below threshold)")
    @GetMapping("/dry/{thresholdPercent}")
    public List<FuelTankEntity> getDryTanks(@PathVariable double thresholdPercent) {
        return fuelTankService.getDryTanks(thresholdPercent);
    }
}
