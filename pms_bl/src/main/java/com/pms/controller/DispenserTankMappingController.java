package com.pms.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pms.dto.DispenserTankMappingDTO;
import com.pms.entity.DispenserTankMappingEntity;
import com.pms.entity.FuelDispenserEntity;
import com.pms.entity.FuelTankEntity;
import com.pms.entity.NozzleEntity;
import com.pms.repository.NozzleRepository;
import com.pms.repository.DispenserTankMappingRepository;
import com.pms.repository.FuelDispenserRepository;
import com.pms.repository.FuelTankRepository;
import com.pms.service.AuthService;
import com.pms.service.DispenserTankMappingService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.List;
import java.util.stream.Collectors;

import javax.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/dispenser-tank-mapping")
@Tag(
    name = "Dispenser Tank Mapping",
    description = "API for managing dispenser-tank relationships"
)
public class DispenserTankMappingController {

    @Autowired
    private DispenserTankMappingRepository mappingRepository;

    @Autowired
    private FuelDispenserRepository dispenserRepository;

    @Autowired
    private FuelTankRepository tankRepository;

    @Autowired
    private NozzleRepository nozzleRepository;

    @Autowired
    private AuthService authService;


    @Autowired
    private DispenserTankMappingService mappingService;

    // ============================================================
    // GET ALL MAPPINGS
    // ============================================================

    @Operation(
        summary = "Get all mappings",
        description = "Get mappings filtered by tenant and branch"
    )
    @GetMapping
    public List<DispenserTankMappingDTO> getAll(
            HttpServletRequest request,
            @RequestParam(required = false) Long branchId) {

        try {

            String authHeader =
                    request.getHeader("Authorization");

            if (authHeader != null &&
                authHeader.startsWith("Bearer ")) {

                String token =
                        authHeader.substring(7);

                var currentUser =
                        authService.getUserByToken(token);

                if (currentUser != null &&
                    currentUser.getRole() != null &&
                    !currentUser.getRole().equals("ADMIN")) {

                    Long tenantId =
                            currentUser.getTenantId();

                    if (tenantId != null) {

                        var mappings =
                                mappingRepository.findAll()
                                    .stream()
                                    .filter(mapping ->
                                        tenantId.equals(
                                            mapping.getTenantId()
                                        )
                                    );

                        if (branchId != null) {

                            mappings =
                                mappings.filter(mapping ->
                                    branchId.equals(
                                        mapping.getBranchId()
                                    )
                                );
                        }

                        return mappings
                                .map(this::mapToDTO)
                                .collect(
                                    Collectors.toList()
                                );
                    }
                }
            }

            // ====================================================
            // ADMIN
            // ====================================================

            var mappings =
                    mappingRepository
                        .findAll()
                        .stream();

            if (branchId != null) {

                mappings =
                        mappings.filter(mapping ->
                            branchId.equals(
                                mapping.getBranchId()
                            )
                        );
            }

            return mappings
                    .map(this::mapToDTO)
                    .collect(
                        Collectors.toList()
                    );

        } catch (Exception e) {

            e.printStackTrace();

            return mappingRepository
                    .findAll()
                    .stream()
                    .map(this::mapToDTO)
                    .collect(
                        Collectors.toList()
                    );
        }
    }


    // ============================================================
    // GET BY DISPENSER
    // ============================================================

    @Operation(
        summary = "Get mappings by dispenser ID"
    )
    @GetMapping("/dispenser/{dispenserId}")
    public List<DispenserTankMappingDTO> getByDispenserId(
            @PathVariable Long dispenserId) {

        return mappingRepository
                .findByDispenserId(dispenserId)
                .stream()
                .map(this::mapToDTO)
                .collect(
                    Collectors.toList()
                );
    }


    // ============================================================
    // GET BY TANK
    // ============================================================

    @Operation(
        summary = "Get mappings by tank ID"
    )
    @GetMapping("/tank/{tankId}")
    public List<DispenserTankMappingDTO> getByTankId(
            @PathVariable Long tankId) {

        return mappingRepository
                .findByTankId(tankId)
                .stream()
                .map(this::mapToDTO)
                .collect(
                    Collectors.toList()
                );
    }


    // ============================================================
    // GET BY NOZZLE
    // ============================================================

    @Operation(summary = "Get mappings by nozzle ID")
    @GetMapping("/nozzle/{nozzleId}")
    public List<DispenserTankMappingDTO> getByNozzleId(
            @PathVariable Long nozzleId) {

        return mappingRepository
                .findByNozzleId(nozzleId)
                .stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }


    // ============================================================
    // CREATE
    // ============================================================

    @Operation(summary = "Create a new mapping")
    @PostMapping
    public DispenserTankMappingDTO create(@RequestBody DispenserTankMappingDTO mappingDTO) {

        return mappingService.create(mappingDTO);
    }


    // ============================================================
    // UPDATE
    // ============================================================

    @Operation(
        summary = "Update a mapping by ID"
    )
    @PutMapping("/{id}")
    public ResponseEntity<DispenserTankMappingDTO> update(
            @PathVariable Long id,
            @RequestBody DispenserTankMappingDTO mappingDTO) {

        return mappingRepository.findById(id)
                .map(existing -> {

                    // ============================================
                    // UPDATE DISPENSER
                    // ============================================

                    if (mappingDTO.getDispenserId() != null) {

                        FuelDispenserEntity dispenser =
                                dispenserRepository
                                    .findById(
                                        mappingDTO.getDispenserId()
                                    )
                                    .orElseThrow(() ->
                                        new RuntimeException(
                                            "Dispenser not found: "
                                            + mappingDTO.getDispenserId()
                                        )
                                    );

                        existing.setDispenser(
                                dispenser
                        );
                    }


                    // ============================================
                    // UPDATE TANK
                    // ============================================

                    if (mappingDTO.getTankId() != null) {

                        FuelTankEntity tank =
                                tankRepository
                                    .findById(
                                        mappingDTO.getTankId()
                                    )
                                    .orElseThrow(() ->
                                        new RuntimeException(
                                            "Tank not found: "
                                            + mappingDTO.getTankId()
                                        )
                                    );

                        existing.setTank(
                                tank
                        );
                    }


                    // ============================================
                    // UPDATE NOZZLE
                    // ============================================

                    if (mappingDTO.getNozzleId() != null) {
                        NozzleEntity nozzle = nozzleRepository
                                .findById(mappingDTO.getNozzleId())
                                .orElseThrow(() -> new RuntimeException(
                                        "Nozzle not found: " + mappingDTO.getNozzleId()));

                        FuelDispenserEntity dispenser = existing.getDispenser();
                        FuelTankEntity tank = existing.getTank();
                        validateNozzleMapping(nozzle, dispenser, tank, existing.getTenantId(), existing.getBranchId());
                        existing.setNozzle(nozzle);
                        existing.setFuelType(nozzle.getFuelType());
                    }


                    // ============================================
                    // UPDATE STATUS
                    // ============================================

                    existing.setStatus(
                            mappingDTO.getStatus()
                    );


                    // ============================================
                    // KEEP TENANT / BRANCH CONSISTENT
                    // ============================================

                    if (existing.getDispenser() != null) {

                        existing.setTenantId(
                            existing
                                .getDispenser()
                                .getTenantId()
                        );

                        existing.setBranchId(
                            existing
                                .getDispenser()
                                .getBranchId()
                        );
                    }


                    // ============================================
                    // SAVE
                    // ============================================

                    DispenserTankMappingEntity saved =
                            mappingRepository.save(
                                existing
                            );


                    // ============================================
                    // RESPONSE
                    // ============================================

                    return ResponseEntity.ok(
                        mapToDTO(saved)
                    );

                })
                .orElse(
                    ResponseEntity.notFound().build()
                );
    }


    // ============================================================
    // DELETE
    // ============================================================

    @Operation(
        summary = "Delete a mapping by ID"
    )
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id) {

        if (mappingRepository.existsById(id)) {

            mappingRepository.deleteById(id);

            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.notFound().build();
    }


    // ============================================================
    // DELETE BY DISPENSER
    // ============================================================

    @Operation(
        summary = "Delete all mappings for a dispenser"
    )
    @DeleteMapping("/dispenser/{dispenserId}")
    public ResponseEntity<Void> deleteByDispenserId(
            @PathVariable Long dispenserId) {

        mappingRepository.deleteByDispenserId(
            dispenserId
        );

        return ResponseEntity.noContent().build();
    }


    private void validateNozzleMapping(
            NozzleEntity nozzle,
            FuelDispenserEntity dispenser,
            FuelTankEntity tank,
            Long tenantId,
            Long branchId) {

        if (nozzle.getTenantId() == null || !nozzle.getTenantId().equals(tenantId)) {
            throw new IllegalArgumentException("Nozzle does not belong to the selected tenant");
        }
        if (nozzle.getBranchId() == null || !nozzle.getBranchId().equals(branchId)) {
            throw new IllegalArgumentException("Nozzle does not belong to the selected branch");
        }
        if (nozzle.getDispenserId() == null || !nozzle.getDispenserId().equals(dispenser.getId())) {
            throw new IllegalArgumentException("Selected nozzle does not belong to the selected dispenser");
        }
        if (nozzle.getTankId() != null && !nozzle.getTankId().equals(tank.getId())) {
            throw new IllegalArgumentException("Selected nozzle is already assigned to a different tank");
        }
    }


    // ============================================================
    // DTO MAPPING
    // ============================================================

    private DispenserTankMappingDTO mapToDTO(
            DispenserTankMappingEntity entity) {

        DispenserTankMappingDTO dto =
                new DispenserTankMappingDTO();

        dto.setId(
                entity.getId()
        );

        dto.setTenantId(
                entity.getTenantId()
        );

        dto.setBranchId(
                entity.getBranchId()
        );


        // ========================================================
        // DISPENSER
        // ========================================================

        if (entity.getDispenser() != null) {

            dto.setDispenserId(
                    entity
                        .getDispenser()
                        .getId()
            );

            dto.setDispenserName(
                    entity
                        .getDispenser()
                        .getName()
            );
        }


        // ========================================================
        // TANK
        // ========================================================

        if (entity.getTank() != null) {

            dto.setTankId(
                    entity
                        .getTank()
                        .getId()
            );

            dto.setTankName(
                    entity
                        .getTank()
                        .getTankName()
            );

            dto.setTankCapacity(
                    entity
                        .getTank()
                        .getCapacity()
            );

            dto.setTankNumber(
                    entity
                        .getTank()
                        .getName()
            );
        }


        // ========================================================
        // OTHER DATA
        // ========================================================

        dto.setFuelType(
                entity.getFuelType()
        );

        if (entity.getNozzle() != null) {
            dto.setNozzleId(entity.getNozzle().getId());
            dto.setNozzleName(entity.getNozzle().getNozzleName());
            dto.setNozzleNumber(entity.getNozzle().getNozzleNumber());
        }

        dto.setStatus(
                entity.getStatus()
        );


        return dto;
    }
}