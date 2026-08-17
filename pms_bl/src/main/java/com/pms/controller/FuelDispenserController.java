package com.pms.controller;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pms.entity.FuelDispenserEntity;
import com.pms.repository.FuelDispenserRepository;
import com.pms.service.AuthService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.List;
import java.util.Optional;
import javax.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/dispenser")
@Tag(name = "Fuel Dispenser", description = "API for managing fuel dispensers")
public class FuelDispenserController {

    @Autowired
    private FuelDispenserRepository fuelDispenserRepository;

    @Autowired
    private AuthService authService;

    @Operation(summary = "Get all fuel dispensers (filtered by tenant and branch for non-admin)")
    @GetMapping
    public List<FuelDispenserEntity> getAll(HttpServletRequest request, @RequestParam(required = false) Long branchId) {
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
                        var dispensers = fuelDispenserRepository.findAll().stream()
                            .filter(dispenser -> tenantId.equals(dispenser.getTenantId()));
                        // Further filter by branch if provided
                        if (branchId != null) {
                            dispensers = dispensers.filter(dispenser -> branchId.equals(dispenser.getBranchId()));
                        }
                        return dispensers.toList();
                    }
                }
            }
            // Admin or no token - return all dispensers, or filter by branch if provided
            if (branchId != null) {
                return fuelDispenserRepository.findAll().stream()
                    .filter(dispenser -> branchId.equals(dispenser.getBranchId()))
                    .toList();
            }
            return fuelDispenserRepository.findAll();
        } catch (Exception e) {
            return fuelDispenserRepository.findAll();
        }
    }

    @Operation(summary = "Get fuel dispenser by ID")
    @GetMapping("/{id}")
    public ResponseEntity<FuelDispenserEntity> getById(@PathVariable Long id) {
        Optional<FuelDispenserEntity> dispenser = fuelDispenserRepository.findById(id);
        return dispenser.map(ResponseEntity::ok)
                        .orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Create a new fuel dispenser")
    @PostMapping
    public FuelDispenserEntity create(@RequestBody FuelDispenserEntity dispenser) {
        return fuelDispenserRepository.save(dispenser);
    }

    @Operation(summary = "Update a fuel dispenser by ID")
   
    @PutMapping("/{id}")
    public ResponseEntity<FuelDispenserEntity> update(@PathVariable Long id, @RequestBody FuelDispenserEntity updatedDispenser) {
        return fuelDispenserRepository.findById(id)
                .map(existing -> {
                    existing.setName(updatedDispenser.getName());
                    existing.setFuelType(updatedDispenser.getFuelType());
                    existing.setStatus(updatedDispenser.getStatus());
                    existing.setLocation(updatedDispenser.getLocation());
                    existing.setManufacturer(updatedDispenser.getManufacturer());
                    existing.setCapacity(updatedDispenser.getCapacity());
                    return ResponseEntity.ok(fuelDispenserRepository.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Delete a fuel dispenser by ID")
   
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (fuelDispenserRepository.existsById(id)) {
            fuelDispenserRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}