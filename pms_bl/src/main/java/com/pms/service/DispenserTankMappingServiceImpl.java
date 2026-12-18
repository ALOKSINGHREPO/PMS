package com.pms.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pms.dto.DispenserTankMappingDTO;
import com.pms.entity.DispenserTankMappingEntity;
import com.pms.entity.FuelDispenserEntity;
import com.pms.entity.FuelTankEntity;
import com.pms.entity.NozzleEntity;
import com.pms.repository.DispenserTankMappingRepository;
import com.pms.repository.FuelDispenserRepository;
import com.pms.repository.FuelTankRepository;
import com.pms.repository.NozzleRepository;
import com.pms.service.DispenserTankMappingService;

@Service
public class DispenserTankMappingServiceImpl
        implements DispenserTankMappingService {

    @Autowired
    private DispenserTankMappingRepository mappingRepository;

    @Autowired
    private FuelDispenserRepository dispenserRepository;

    @Autowired
    private FuelTankRepository tankRepository;

    @Autowired
    private NozzleRepository nozzleRepository;

    // =========================================================
    // CREATE MAPPING
    // =========================================================

    @Override
    @Transactional
    public DispenserTankMappingDTO create(
            DispenserTankMappingDTO mappingDTO) {

        if (mappingDTO == null) {
            throw new RuntimeException(
                    "Mapping data is required"
            );
        }

        // =====================================================
        // REQUIRED FIELDS
        // =====================================================

        if (mappingDTO.getTenantId() == null) {
            throw new RuntimeException(
                    "Tenant ID is required"
            );
        }

        if (mappingDTO.getBranchId() == null) {
            throw new RuntimeException(
                    "Branch ID is required"
            );
        }

        if (mappingDTO.getDispenserId() == null) {
            throw new RuntimeException(
                    "Dispenser ID is required"
            );
        }

        if (mappingDTO.getTankId() == null) {
            throw new RuntimeException(
                    "Tank ID is required"
            );
        }

        if (mappingDTO.getNozzleId() == null) {
            throw new RuntimeException(
                    "Nozzle ID is required"
            );
        }

        // =====================================================
        // FIND DISPENSER
        // =====================================================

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

        // =====================================================
        // FIND TANK
        // =====================================================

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

        // =====================================================
        // FIND NOZZLE
        // =====================================================

        NozzleEntity nozzle =
                nozzleRepository
                        .findById(
                                mappingDTO.getNozzleId()
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Nozzle not found: "
                                                + mappingDTO.getNozzleId()
                                )
                        );

        // =====================================================
        // VALIDATE TENANT / BRANCH
        // =====================================================

        validateTenantAndBranch(
                dispenser,
                tank,
                nozzle,
                mappingDTO.getTenantId(),
                mappingDTO.getBranchId()
        );

        // =====================================================
        // TANK MUST HAVE FUEL TYPE
        // =====================================================

        if (tank.getFuelType() == null) {
            throw new RuntimeException(
                    "Selected tank does not have a fuel type"
            );
        }

        // =====================================================
        // CREATE ENTITY
        // =====================================================

        DispenserTankMappingEntity entity =
                new DispenserTankMappingEntity();

        // =====================================================
        // BASIC DATA
        // =====================================================

        entity.setTenantId(
                mappingDTO.getTenantId()
        );

        entity.setBranchId(
                mappingDTO.getBranchId()
        );

        entity.setStatus(
                mappingDTO.getStatus() != null
                        ? mappingDTO.getStatus()
                        : "ACTIVE"
        );

        // =====================================================
        // DISPENSER
        // =====================================================

        entity.setDispenser(
                dispenser
        );

        // =====================================================
        // TANK
        // =====================================================

        entity.setTank(
                tank
        );

        // =====================================================
        // NOZZLE
        // =====================================================

        /*
         * IMPORTANT:
         *
         * This fixes:
         *
         * not-null property references a null or transient value:
         * DispenserTankMappingEntity.nozzle
         */

        entity.setNozzle(
                nozzle
        );

        // =====================================================
        // FUEL TYPE
        // =====================================================

        /*
         * Fuel type comes from the selected TANK.
         *
         * Do not take fuel type from the nozzle.
         * Do not trust the frontend fuelType.
         */

        entity.setFuelType(
                tank.getFuelType().getName()
        );

        // =====================================================
        // SAVE
        // =====================================================

        DispenserTankMappingEntity saved =
                mappingRepository.save(entity);

        // =====================================================
        // RESPONSE
        // =====================================================

        return mapToDTO(saved);
    }

    // =========================================================
    // TENANT / BRANCH VALIDATION
    // =========================================================

    private void validateTenantAndBranch(
            FuelDispenserEntity dispenser,
            FuelTankEntity tank,
            NozzleEntity nozzle,
            Long tenantId,
            Long branchId) {

        // -----------------------------------------------------
        // DISPENSER
        // -----------------------------------------------------

        if (!tenantId.equals(
                dispenser.getTenantId())) {

            throw new RuntimeException(
                    "Dispenser does not belong to tenant"
            );
        }

        if (!branchId.equals(
                dispenser.getBranchId())) {

            throw new RuntimeException(
                    "Dispenser does not belong to branch"
            );
        }

        // -----------------------------------------------------
        // TANK
        // -----------------------------------------------------

        if (!tenantId.equals(
                tank.getTenantId())) {

            throw new RuntimeException(
                    "Tank does not belong to tenant"
            );
        }

        if (!branchId.equals(
                tank.getBranchId())) {

            throw new RuntimeException(
                    "Tank does not belong to branch"
            );
        }

        // -----------------------------------------------------
        // NOZZLE
        // -----------------------------------------------------

        if (!tenantId.equals(
                nozzle.getTenantId())) {

            throw new RuntimeException(
                    "Nozzle does not belong to tenant"
            );
        }

        if (!branchId.equals(
                nozzle.getBranchId())) {

            throw new RuntimeException(
                    "Nozzle does not belong to branch"
            );
        }
    }

    // =========================================================
    // ENTITY -> DTO
    // =========================================================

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

        // -----------------------------------------------------
        // DISPENSER
        // -----------------------------------------------------

        if (entity.getDispenser() != null) {

            dto.setDispenserId(
                    entity.getDispenser().getId()
            );
        }

        // -----------------------------------------------------
        // TANK
        // -----------------------------------------------------

        if (entity.getTank() != null) {

            dto.setTankId(
                    entity.getTank().getId()
            );

            /*
             * Fuel type displayed from tank.
             */
            if (entity.getTank().getFuelType() != null) {

                dto.setFuelType(
                        entity
                                .getTank()
                                .getFuelType()
                                .getName()
                );
            }
        }

        // -----------------------------------------------------
        // NOZZLE
        // -----------------------------------------------------

        if (entity.getNozzle() != null) {

            dto.setNozzleId(
                    entity.getNozzle().getId()
            );
        }

        // -----------------------------------------------------
        // STATUS
        // -----------------------------------------------------

        dto.setStatus(
                entity.getStatus()
        );

        return dto;
    }
}