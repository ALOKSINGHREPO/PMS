package com.pms.controller;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import javax.servlet.http.HttpServletRequest;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pms.MapStructMapper.FuelDispenserMapper;
import com.pms.dto.DispenserTankMappingDTO;
import com.pms.dto.FuelDispenserDTO;
import com.pms.entity.DispenserTankMappingEntity;
import com.pms.entity.FuelDispenserEntity;
import com.pms.repository.DispenserTankMappingRepository;
import com.pms.repository.FuelDispenserRepository;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/dispenser")
@Tag(name = "Fuel Dispenser", description = "Fuel Dispenser API")
public class FuelDispenserController {

    private static final Logger logger = LoggerFactory.getLogger(FuelDispenserController.class);

    @Autowired
    private FuelDispenserRepository fuelDispenserRepository;

    @Autowired
    private DispenserTankMappingRepository mappingRepository;

    @Autowired
    private FuelDispenserMapper fuelDispenserMapper;

    // ==========================================================
    // GET ALL DISPENSERS
    // ==========================================================

    @GetMapping
@Operation(summary = "Get dispensers by tenant and branch")
public ResponseEntity<List<FuelDispenserDTO>> getAll(
        @RequestParam Long tenantId,
        @RequestParam Long branchId) {

    logger.info(
            "GET /api/dispenser - Fetching dispensers for tenantId: {}, branchId: {}",
            tenantId,
            branchId
    );

    try {

        List<FuelDispenserEntity> dispensers =
                fuelDispenserRepository.findByTenantIdAndBranchId(
                        tenantId,
                        branchId
                );

        logger.info("Found {} dispensers", dispensers.size());

        // TEMPORARY DEBUG
        dispensers.forEach(d -> {

            logger.info(
                    "DISPENSER ENTITY -> id={}, tenantId={}, branchId={}, " +
                    "code={}, name={}, status={}, location={}, " +
                    "serialNumber={}, manufacturer={}, model={}, " +
                    "flowRate={}, totalDispensed={}, currentReading={}, " +
                    "createdAt={}, updatedAt={}",

                    d.getId(),
                    d.getTenantId(),
                    d.getBranchId(),
                    d.getDispenserCode(),
                    d.getName(),
                    d.getStatus(),
                    d.getLocation(),
                    d.getSerialNumber(),
                    d.getManufacturer(),
                    d.getModel(),
                    d.getFlowRate(),
                    d.getTotalDispensed(),
                    d.getCurrentReading(),
                    d.getCreatedAt(),
                    d.getUpdatedAt()
            );
        });

        List<FuelDispenserDTO> response =
                dispensers.stream()
                        .map(fuelDispenserMapper::toDTO)
                        .collect(Collectors.toList());

        // TEMPORARY DEBUG
        response.forEach(d ->
                logger.info(
                        "DISPENSER DTO -> id={}, tenantId={}, branchId={}, " +
                        "code={}, name={}, status={}, createdAt={}, updatedAt={}",
                        d.getId(),
                        d.getTenantId(),
                        d.getBranchId(),
                        d.getDispenserCode(),
                        d.getName(),
                        d.getStatus(),
                        d.getCreatedAt(),
                        d.getUpdatedAt()
                )
        );

        return ResponseEntity.ok(response);

    } catch (Exception e) {

        logger.error(
                "Error fetching dispensers for tenantId: {}, branchId: {}",
                tenantId,
                branchId,
                e
        );

        return ResponseEntity.internalServerError().build();
    }
}

    // ==========================================================
    // GET BY ID
    // ==========================================================

    @GetMapping("/{id}")
    @Operation(summary = "Get dispenser by ID")
    public ResponseEntity<FuelDispenserDTO> getById(
            @PathVariable Long id) {

        logger.info("GET /api/dispenser/{} - Fetching dispenser by ID", id);

        try {
            Optional<FuelDispenserEntity> entity =
                    fuelDispenserRepository.findById(id);

            if (entity.isPresent()) {
                logger.debug("Found dispenser with ID: {}", id);
                return ResponseEntity.ok(fuelDispenserMapper.toDTO(entity.get()));
            } else {
                logger.warn("Dispenser not found with ID: {}", id);
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            logger.error("Error fetching dispenser with ID: {}", id, e);
            return ResponseEntity.internalServerError().build();
        }
    }

    // ==========================================================
    // CREATE
    // ==========================================================

    @PostMapping("/{tenantId}/{branchId}")
    @Operation(summary = "Create fuel dispenser")
    public ResponseEntity<FuelDispenserDTO> create(
            @PathVariable Long tenantId,
            @PathVariable Long branchId,
            @RequestBody FuelDispenserDTO dto) {

        logger.info("POST /api/dispenser/{}/{} - Creating new dispenser with name: {}, code: {}", 
                   tenantId, branchId, dto.getName(), dto.getDispenserCode());

        try {
            // Validation: Ensure required fields are not null
            if (dto.getName() == null || dto.getName().trim().isEmpty()) {
                logger.warn("Validation failed: Dispenser name is required");
                return ResponseEntity.badRequest().build();
            }

            if (dto.getDispenserCode() == null || dto.getDispenserCode().trim().isEmpty()) {
                logger.warn("Validation failed: Dispenser code is required");
                return ResponseEntity.badRequest().build();
            }

            FuelDispenserEntity entity =
                    fuelDispenserMapper.toEntity(dto);

            // Tenant and branch are controlled by URL
            entity.setTenantId(tenantId);
            entity.setBranchId(branchId);

            logger.debug("Saving dispenser entity to database");
            FuelDispenserEntity saved =
                    fuelDispenserRepository.save(entity);

            logger.info("Successfully created dispenser with ID: {} for tenantId: {}, branchId: {}", 
                       saved.getId(), tenantId, branchId);

            return ResponseEntity.ok(
                    fuelDispenserMapper.toDTO(saved)
            );
        } catch (Exception e) {
            logger.error("Error creating dispenser for tenantId: {}, branchId: {}", tenantId, branchId, e);
            return ResponseEntity.internalServerError().build();
        }
    }

    // ==========================================================
    // UPDATE
    // ==========================================================

    @PutMapping("/{tenantId}/{branchId}/{id}")
    @Operation(summary = "Update fuel dispenser")
    public ResponseEntity<FuelDispenserDTO> update(
            @PathVariable Long tenantId,
            @PathVariable Long branchId,
            @PathVariable Long id,
            @RequestBody FuelDispenserDTO dto) {

        logger.info("PUT /api/dispenser/{}/{}/{} - Updating dispenser with name: {}", 
                   tenantId, branchId, id, dto.getName());

        try {
            return fuelDispenserRepository.findById(id)
                    .map(entity -> {
                        logger.debug("Found dispenser with ID: {}, applying updates", id);

                        entity.setDispenserCode(dto.getDispenserCode());
                        entity.setName(dto.getName());
                        entity.setLocation(dto.getLocation());
                        entity.setStatus(dto.getStatus());
                        entity.setSerialNumber(dto.getSerialNumber());
                        entity.setManufacturer(dto.getManufacturer());
                        entity.setModel(dto.getModel());
                        entity.setInstallationDate(dto.getInstallationDate());
                        entity.setLastCalibrationDate(dto.getLastCalibrationDate());
                        entity.setNextCalibrationDueDate(dto.getNextCalibrationDueDate());
                        entity.setFlowRate(dto.getFlowRate());
                        entity.setMaxDispensePerTransaction(dto.getMaxDispensePerTransaction());
                        entity.setTotalDispensed(dto.getTotalDispensed());
                        entity.setCurrentReading(dto.getCurrentReading());
                        entity.setIpAddress(dto.getIpAddress());
                        entity.setHardwareStatus(dto.getHardwareStatus());

                        // Keep tenant and branch
                        entity.setTenantId(tenantId);
                        entity.setBranchId(branchId);

                        logger.debug("Saving updated dispenser entity");
                        FuelDispenserEntity updated = fuelDispenserRepository.save(entity);

                        logger.info("Successfully updated dispenser with ID: {}", id);
                        return ResponseEntity.ok(fuelDispenserMapper.toDTO(updated));
                    })
                    .orElseGet(() -> {
                        logger.warn("Dispenser not found with ID: {} for update", id);
                        return ResponseEntity.notFound().build();
                    });
        } catch (Exception e) {
            logger.error("Error updating dispenser with ID: {} for tenantId: {}, branchId: {}", id, tenantId, branchId, e);
            return ResponseEntity.internalServerError().build();
        }
    }

    // ==========================================================
    // DELETE
    // ==========================================================

   @DeleteMapping("/{id}")
   @Operation(summary = "Delete fuel dispenser")
        public ResponseEntity<Void> delete(
                @PathVariable Long id,
                @RequestParam Long tenantId,
                @RequestParam Long branchId) {

        logger.info("DELETE /api/dispenser/{} - Deleting dispenser for tenantId: {}, branchId: {}", id, tenantId, branchId);

        try {
            Optional<FuelDispenserEntity> dispenser = fuelDispenserRepository.findById(id);

            if (!dispenser.isPresent()) {
                logger.warn("Dispenser not found with ID: {} for deletion", id);
                return ResponseEntity.notFound().build();
            }

            FuelDispenserEntity entity = dispenser.get();

            // Tenant and branch security check
            if (!tenantId.equals(entity.getTenantId())
                    || !branchId.equals(entity.getBranchId())) {
                logger.warn("Security check failed: tenantId or branchId mismatch for dispenser ID: {}", id);
                return ResponseEntity.notFound().build();
            }

            // Do not delete a dispenser that still has tank/nozzle mappings
            List<DispenserTankMappingEntity> mappings = mappingRepository.findByDispenserId(id);

            if (!mappings.isEmpty()) {
                logger.warn("Cannot delete dispenser ID: {} - has {} active mappings", id, mappings.size());
                return ResponseEntity.status(409).build();
            }

            logger.debug("Deleting dispenser with ID: {}", id);
            fuelDispenserRepository.delete(entity);

            logger.info("Successfully deleted dispenser with ID: {}", id);
            return ResponseEntity.noContent().build();
        } catch (Exception e) {
            logger.error("Error deleting dispenser with ID: {} for tenantId: {}, branchId: {}", id, tenantId, branchId, e);
            return ResponseEntity.internalServerError().build();
        }
        }

    // ==========================================================
    // DISPENSER -> TANK MAPPINGS
    // ==========================================================

    @GetMapping("/{id}/mappings")
    @Operation(summary = "Get tank mappings for dispenser")
    public ResponseEntity<List<DispenserTankMappingDTO>> getMappings(
            @PathVariable Long id) {

        List<DispenserTankMappingEntity> mappings =
                mappingRepository.findByDispenserId(id);

        List<DispenserTankMappingDTO> list =
                mappings.stream()
                        .map(m -> {

                            DispenserTankMappingDTO dto =
                                    new DispenserTankMappingDTO();

                            dto.setId(m.getId());

                            dto.setDispenserId(
                                    m.getDispenser().getId()
                            );

                            dto.setTankId(
                                    m.getTank().getId()
                            );

                            dto.setNozzleNumber(
                                    m.getNozzleNumber()
                            );

                            dto.setStatus(
                                    m.getStatus()
                            );

                            dto.setTankName(
                                    m.getTank().getTankName()
                            );

                            dto.setTankCapacity(
                                    m.getTank().getCapacity()
                            );

                            return dto;
                        })
                        .collect(Collectors.toList());

        return ResponseEntity.ok(list);
    }
}