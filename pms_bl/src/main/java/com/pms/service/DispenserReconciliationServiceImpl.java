
package com.pms.service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pms.MapStructMapper.DispenserReconciliationMapper;
import com.pms.dto.DispenserReconciliationDTO;
import com.pms.entity.DispenserReconciliationEntity;
import com.pms.entity.DispenserTankMappingEntity;
import com.pms.entity.FuelTankEntity;
import com.pms.repository.DispenserReconciliationRepository;
import com.pms.repository.DispenserTankMappingRepository;
import com.pms.repository.FuelTankRepository;

@Service
public class DispenserReconciliationServiceImpl
        implements DispenserReconciliationService {

    @Autowired
    private DispenserReconciliationRepository
            dispenserReconciliationRepository;

    @Autowired
    private DispenserReconciliationMapper
            dispenserReconciliationMapper;

    @Autowired
    private DispenserTankMappingRepository
            dispenserTankMappingRepository;

    @Autowired
    private FuelTankRepository
            fuelTankRepository;


    // =========================================================
    // CREATE
    // =========================================================

    @Override
    @Transactional
    public DispenserReconciliationDTO create(
            DispenserReconciliationDTO dto) {

        validateCreate(dto);

        BigDecimal openingMeter =
                safeAmount(dto.getOpeningMeter());

        BigDecimal closingMeter =
                safeAmount(dto.getClosingMeter());

        BigDecimal expectedSalesAmount =
                safeAmount(dto.getExpectedSalesAmount());

        BigDecimal cashCollected =
                safeAmount(dto.getCashCollected());

        BigDecimal upiCollected =
                safeAmount(dto.getUpiCollected());

        BigDecimal cardCollected =
                safeAmount(dto.getCardCollected());

        BigDecimal creditCollected =
                safeAmount(dto.getCreditCollected());


        // =====================================================
        // DISPENSER LITRES
        // Closing Meter - Opening Meter
        // =====================================================

        BigDecimal dispenserLitres =
                closingMeter.subtract(openingMeter);

        if (dispenserLitres.compareTo(
                BigDecimal.ZERO) < 0) {

            throw new RuntimeException(
                    "Closing meter cannot be less than opening meter"
            );
        }


        // =====================================================
        // TOTAL COLLECTED
        // =====================================================

        BigDecimal totalCollected =
                cashCollected
                        .add(upiCollected)
                        .add(cardCollected)
                        .add(creditCollected);


        // =====================================================
        // DIFFERENCE
        // Total Collected - Expected Sales
        // =====================================================

        BigDecimal differenceAmount =
                totalCollected.subtract(
                        expectedSalesAmount
                );


        // =====================================================
        // STATUS
        // =====================================================

        String status =
                calculateStatus(differenceAmount);


        // =====================================================
        // FIND TANK FROM DISPENSER / NOZZLE MAPPING
        // =====================================================

        DispenserTankMappingEntity mapping =
                findTankMapping(
                        dto.getTenantId(),
                        dto.getBranchId(),
                        dto.getDispenserId(),
                        dto.getNozzleId()
                );


        // =====================================================
        // REDUCE TANK
        // =====================================================

        reduceTank(
                mapping.getTank().getId(),
                dispenserLitres
        );


        // =====================================================
        // DTO -> ENTITY
        // =====================================================

        DispenserReconciliationEntity entity =
                dispenserReconciliationMapper.toEntity(dto);

        if (entity == null) {

            throw new RuntimeException(
                    "Unable to create dispenser reconciliation entity"
            );
        }


        // =====================================================
        // SET CALCULATED VALUES
        // =====================================================

        entity.setOpeningMeter(
                openingMeter
        );

        entity.setClosingMeter(
                closingMeter
        );

        entity.setDispenserLitres(
                dispenserLitres
        );

        entity.setExpectedSalesAmount(
                expectedSalesAmount
        );

        entity.setCashCollected(
                cashCollected
        );

        entity.setUpiCollected(
                upiCollected
        );

        entity.setCardCollected(
                cardCollected
        );

        entity.setCreditCollected(
                creditCollected
        );

        entity.setTotalCollected(
                totalCollected
        );

        entity.setDifferenceAmount(
                differenceAmount
        );

        entity.setStatus(
                status
        );


        // =====================================================
        // SAVE
        // =====================================================

        DispenserReconciliationEntity saved =
                dispenserReconciliationRepository.save(
                        entity
                );


        // =====================================================
        // ENTITY -> DTO
        // =====================================================

        return dispenserReconciliationMapper.toDTO(saved);
    }


    // =========================================================
    // GET BY ID
    // =========================================================

    @Override
    public DispenserReconciliationDTO getById(
            Long tenantId,
            Long branchId,
            Long id) {

        DispenserReconciliationEntity entity =
                dispenserReconciliationRepository
                        .findByIdAndTenantIdAndBranchId(
                                id,
                                tenantId,
                                branchId
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Dispenser reconciliation not found: "
                                                + id
                                )
                        );

        return dispenserReconciliationMapper.toDTO(entity);
    }


    // =========================================================
    // GET ALL
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public List<DispenserReconciliationDTO> getAll(
            Long tenantId,
            Long branchId) {

        List<DispenserReconciliationEntity> entities =
                dispenserReconciliationRepository
                        .findByTenantIdAndBranchId(
                                tenantId,
                                branchId
                        );

        return entities.stream()
                .map(entity -> {

                    DispenserReconciliationDTO dto =
                            dispenserReconciliationMapper
                                    .toDTO(entity);

                    populateMappingDetails(dto);

                    return dto;
                })
                .toList();
    }


    // =========================================================
    // GET BY DATE
    // =========================================================

    @Override
    public List<DispenserReconciliationDTO> getByDate(
            Long tenantId,
            Long branchId,
            LocalDate reconciliationDate) {

        return dispenserReconciliationRepository
                .findByTenantIdAndBranchIdAndReconciliationDateOrderByDispenserIdAsc(
                        tenantId,
                        branchId,
                        reconciliationDate
                )
                .stream()
                .map(dispenserReconciliationMapper::toDTO)
                .collect(Collectors.toList());
    }


    // =========================================================
    // UPDATE
    // =========================================================

    @Override
    @Transactional
    public DispenserReconciliationDTO update(
            Long tenantId,
            Long branchId,
            Long id,
            DispenserReconciliationDTO dto) {

        validateCreate(dto);

        DispenserReconciliationEntity entity =
                dispenserReconciliationRepository
                        .findByIdAndTenantIdAndBranchId(
                                id,
                                tenantId,
                                branchId
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Dispenser reconciliation not found: "
                                                + id
                                )
                        );


        // =====================================================
        // OLD VALUES
        // =====================================================

        BigDecimal oldDispenserLitres =
                safeAmount(
                        entity.getDispenserLitres()
                );


        // =====================================================
        // NEW VALUES
        // =====================================================

        BigDecimal openingMeter =
                safeAmount(dto.getOpeningMeter());

        BigDecimal closingMeter =
                safeAmount(dto.getClosingMeter());

        BigDecimal expectedSalesAmount =
                safeAmount(dto.getExpectedSalesAmount());

        BigDecimal cashCollected =
                safeAmount(dto.getCashCollected());

        BigDecimal upiCollected =
                safeAmount(dto.getUpiCollected());

        BigDecimal cardCollected =
                safeAmount(dto.getCardCollected());

        BigDecimal creditCollected =
                safeAmount(dto.getCreditCollected());


        // =====================================================
        // DISPENSER LITRES
        // =====================================================

        BigDecimal newDispenserLitres =
                closingMeter.subtract(openingMeter);

        if (newDispenserLitres.compareTo(
                BigDecimal.ZERO) < 0) {

            throw new RuntimeException(
                    "Closing meter cannot be less than opening meter"
            );
        }


        // =====================================================
        // TOTAL COLLECTED
        // =====================================================

        BigDecimal totalCollected =
                cashCollected
                        .add(upiCollected)
                        .add(cardCollected)
                        .add(creditCollected);


        // =====================================================
        // DIFFERENCE
        // =====================================================

        BigDecimal differenceAmount =
                totalCollected.subtract(
                        expectedSalesAmount
                );


        // =====================================================
        // STATUS
        // =====================================================

        String status =
                calculateStatus(differenceAmount);


        // =====================================================
        // FIND NEW TANK
        // =====================================================

        DispenserTankMappingEntity mapping =
                findTankMapping(
                        tenantId,
                        branchId,
                        dto.getDispenserId(),
                        dto.getNozzleId()
                );


        Long newTankId =
                mapping.getTank().getId();


        // =====================================================
        // CHECK OLD TANK
        // =====================================================

        Long oldTankId = null;

        if (entity.getDispenserId() != null &&
                entity.getNozzleId() != null) {

            DispenserTankMappingEntity oldMapping =
                    findTankMapping(
                            tenantId,
                            branchId,
                            entity.getDispenserId(),
                            entity.getNozzleId()
                    );

            if (oldMapping != null &&
                    oldMapping.getTank() != null) {

                oldTankId =
                        oldMapping.getTank().getId();
            }
        }


        // =====================================================
        // INVENTORY ADJUSTMENT
        // =====================================================

        if (oldTankId != null &&
                oldTankId.equals(newTankId)) {

            /*
             * Same tank:
             *
             * Old deduction = oldDispenserLitres
             * New deduction = newDispenserLitres
             *
             * Only adjust the difference.
             */

            BigDecimal adjustment =
                    newDispenserLitres
                            .subtract(oldDispenserLitres);

            if (adjustment.compareTo(
                    BigDecimal.ZERO) > 0) {

                reduceTank(
                        newTankId,
                        adjustment
                );

            } else if (adjustment.compareTo(
                    BigDecimal.ZERO) < 0) {

                increaseTank(
                        newTankId,
                        adjustment.abs()
                );
            }

        } else {

            /*
             * Tank changed.
             *
             * Return old deduction to old tank.
             * Deduct new amount from new tank.
             */

            if (oldTankId != null) {

                increaseTank(
                        oldTankId,
                        oldDispenserLitres
                );
            }

            reduceTank(
                    newTankId,
                    newDispenserLitres
            );
        }


        // =====================================================
        // UPDATE ENTITY
        // =====================================================

        entity.setDispenserId(
                dto.getDispenserId()
        );

        entity.setNozzleId(
                dto.getNozzleId()
        );

        entity.setFuelTypeId(
                dto.getFuelTypeId()
        );

        entity.setReconciliationDate(
                dto.getReconciliationDate()
        );

        entity.setOpeningMeter(
                openingMeter
        );

        entity.setClosingMeter(
                closingMeter
        );

        entity.setDispenserLitres(
                newDispenserLitres
        );

        entity.setExpectedSalesAmount(
                expectedSalesAmount
        );

        entity.setCashCollected(
                cashCollected
        );

        entity.setUpiCollected(
                upiCollected
        );

        entity.setCardCollected(
                cardCollected
        );

        entity.setCreditCollected(
                creditCollected
        );

        entity.setTotalCollected(
                totalCollected
        );

        entity.setDifferenceAmount(
                differenceAmount
        );

        entity.setStatus(
                status
        );

        entity.setNotes(
                dto.getNotes()
        );


        // =====================================================
        // SAVE
        // =====================================================

        DispenserReconciliationEntity saved =
                dispenserReconciliationRepository.save(
                        entity
                );


        return dispenserReconciliationMapper.toDTO(saved);
    }


    // =========================================================
    // DELETE
    // =========================================================

    @Override
    @Transactional
    public void delete(
            Long tenantId,
            Long branchId,
            Long id) {

        DispenserReconciliationEntity entity =
                dispenserReconciliationRepository
                        .findByIdAndTenantIdAndBranchId(
                                id,
                                tenantId,
                                branchId
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Dispenser reconciliation not found: "
                                                + id
                                )
                        );


        // =====================================================
        // RETURN PREVIOUSLY DEDUCTED FUEL TO TANK
        // =====================================================

        BigDecimal dispenserLitres =
                safeAmount(
                        entity.getDispenserLitres()
                );


        if (dispenserLitres.compareTo(
                BigDecimal.ZERO) > 0 &&
                entity.getDispenserId() != null &&
                entity.getNozzleId() != null) {

            DispenserTankMappingEntity mapping =
                    findTankMapping(
                            tenantId,
                            branchId,
                            entity.getDispenserId(),
                            entity.getNozzleId()
                    );

            if (mapping != null &&
                    mapping.getTank() != null &&
                    mapping.getTank().getId() != null) {

                increaseTank(
                        mapping.getTank().getId(),
                        dispenserLitres
                );
            }
        }


        // =====================================================
        // DELETE RECONCILIATION
        // =====================================================

        dispenserReconciliationRepository.delete(
                entity
        );
    }


    // =========================================================
    // FIND TANK MAPPING
    // =========================================================

    private DispenserTankMappingEntity findTankMapping(
            Long tenantId,
            Long branchId,
            Long dispenserId,
            Long nozzleId) {

        if (dispenserId == null) {

            throw new RuntimeException(
                    "Dispenser ID is required"
            );
        }

        if (nozzleId == null) {

            throw new RuntimeException(
                    "Nozzle ID is required"
            );
        }


        List<DispenserTankMappingEntity> mappings =
                dispenserTankMappingRepository
                        .findActiveMappingsByDispenserId(
                                dispenserId
                        );


        if (mappings == null ||
                mappings.isEmpty()) {

            throw new RuntimeException(
                    "No active tank mapping found for dispenser: "
                            + dispenserId
            );
        }


        DispenserTankMappingEntity mapping =
                mappings.stream()
                        .filter(m ->
                                m.getNozzle() != null &&
                                m.getNozzle().getId() != null &&
                                m.getNozzle().getId()
                                        .equals(nozzleId)
                        )
                        .findFirst()
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "No active tank mapping found for nozzle: "
                                                + nozzleId
                                )
                        );


        // =====================================================
        // TENANT VALIDATION
        // =====================================================

        if (mapping.getDispenser() != null &&
                mapping.getDispenser().getTenantId() != null &&
                !tenantId.equals(
                        mapping.getDispenser().getTenantId()
                )) {

            throw new RuntimeException(
                    "Dispenser does not belong to tenant"
            );
        }


        // =====================================================
        // BRANCH VALIDATION
        // =====================================================

        if (mapping.getDispenser() != null &&
                mapping.getDispenser().getBranchId() != null &&
                !branchId.equals(
                        mapping.getDispenser().getBranchId()
                )) {

            throw new RuntimeException(
                    "Dispenser does not belong to branch"
            );
        }


        // =====================================================
        // TANK VALIDATION
        // =====================================================

        if (mapping.getTank() == null ||
                mapping.getTank().getId() == null) {

            throw new RuntimeException(
                    "Tank is not assigned to this dispenser/nozzle"
            );
        }


        return mapping;
    }


    // =========================================================
    // REDUCE TANK
    // =========================================================

    private void reduceTank(
            Long tankId,
            BigDecimal litres) {

        if (tankId == null) {

            throw new RuntimeException(
                    "Tank ID is required"
            );
        }

        if (litres == null ||
                litres.compareTo(
                        BigDecimal.ZERO
                ) <= 0) {

            return;
        }


        FuelTankEntity tank =
                fuelTankRepository
                        .findById(tankId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Fuel tank not found: "
                                                + tankId
                                )
                        );


        if (tank.getCurrentLevel() == null) {

            throw new RuntimeException(
                    "Current tank level is not available"
            );
        }


        if (tank.getCurrentLevel()
                .compareTo(litres) < 0) {

            throw new RuntimeException(
                    "Insufficient fuel in tank. Available: "
                            + tank.getCurrentLevel()
                            + ", Required: "
                            + litres
            );
        }


        tank.setCurrentLevel(
                tank.getCurrentLevel()
                        .subtract(litres)
        );


        fuelTankRepository.save(tank);
    }


    // =========================================================
    // INCREASE TANK
    // =========================================================

    private void increaseTank(
            Long tankId,
            BigDecimal litres) {

        if (tankId == null) {

            throw new RuntimeException(
                    "Tank ID is required"
            );
        }

        if (litres == null ||
                litres.compareTo(
                        BigDecimal.ZERO
                ) <= 0) {

            return;
        }


        FuelTankEntity tank =
                fuelTankRepository
                        .findById(tankId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Fuel tank not found: "
                                                + tankId
                                )
                        );


        if (tank.getCurrentLevel() == null) {

            throw new RuntimeException(
                    "Current tank level is not available"
            );
        }


        tank.setCurrentLevel(
                tank.getCurrentLevel()
                        .add(litres)
        );


        fuelTankRepository.save(tank);
    }


    // =========================================================
    // VALIDATION
    // =========================================================

    private void validateCreate(
            DispenserReconciliationDTO dto) {

        if (dto == null) {

            throw new RuntimeException(
                    "Dispenser reconciliation data is required"
            );
        }


        if (dto.getTenantId() == null) {

            throw new RuntimeException(
                    "Tenant ID is required"
            );
        }


        if (dto.getBranchId() == null) {

            throw new RuntimeException(
                    "Branch ID is required"
            );
        }


        if (dto.getDispenserId() == null) {

            throw new RuntimeException(
                    "Dispenser ID is required"
            );
        }


        if (dto.getNozzleId() == null) {

            throw new RuntimeException(
                    "Nozzle ID is required"
            );
        }


        if (dto.getReconciliationDate() == null) {

            throw new RuntimeException(
                    "Reconciliation date is required"
            );
        }


        if (dto.getOpeningMeter() == null) {

            throw new RuntimeException(
                    "Opening meter is required"
            );
        }


        if (dto.getClosingMeter() == null) {

            throw new RuntimeException(
                    "Closing meter is required"
            );
        }


        validateNonNegative(
                dto.getOpeningMeter(),
                "Opening meter"
        );


        validateNonNegative(
                dto.getClosingMeter(),
                "Closing meter"
        );


        validateNonNegative(
                dto.getExpectedSalesAmount(),
                "Expected sales amount"
        );


        validateNonNegative(
                dto.getCashCollected(),
                "Cash collected"
        );


        validateNonNegative(
                dto.getUpiCollected(),
                "UPI collected"
        );


        validateNonNegative(
                dto.getCardCollected(),
                "Card collected"
        );


        validateNonNegative(
                dto.getCreditCollected(),
                "Credit collected"
        );


        if (dto.getClosingMeter()
                .compareTo(
                        dto.getOpeningMeter()
                ) < 0) {

            throw new RuntimeException(
                    "Closing meter cannot be less than opening meter"
            );
        }
    }


    // =========================================================
    // SAFE AMOUNT
    // =========================================================

    private BigDecimal safeAmount(
            BigDecimal value) {

        return value == null
                ? BigDecimal.ZERO
                : value;
    }


    // =========================================================
    // VALIDATE NON NEGATIVE
    // =========================================================

    private void validateNonNegative(
            BigDecimal value,
            String fieldName) {

        if (value != null &&
                value.compareTo(
                        BigDecimal.ZERO
                ) < 0) {

            throw new RuntimeException(
                    fieldName + " cannot be negative"
            );
        }
    }


    // =========================================================
    // STATUS
    // =========================================================

    private String calculateStatus(
            BigDecimal differenceAmount) {

        if (differenceAmount == null) {
            return "RECONCILED";
        }


        if (differenceAmount.compareTo(
                BigDecimal.ZERO
        ) == 0) {

            return "RECONCILED";
        }


        return "VARIANCE";
    }


    // =========================================================
    // POPULATE MAPPING DETAILS
    // =========================================================

    private void populateMappingDetails(
            DispenserReconciliationDTO dto) {

        if (dto == null) {
            return;
        }


        if (dto.getDispenserId() == null ||
                dto.getNozzleId() == null) {

            return;
        }


        List<DispenserTankMappingEntity> mappings =
                dispenserTankMappingRepository
                        .findActiveMappingsByDispenserId(
                                dto.getDispenserId()
                        );


        if (mappings == null ||
                mappings.isEmpty()) {

            return;
        }


        /*
         * Find the mapping for this particular nozzle.
         */

        DispenserTankMappingEntity mapping =
                mappings.stream()
                        .filter(m ->
                                m.getNozzle() != null &&
                                m.getNozzle().getId() != null &&
                                m.getNozzle().getId()
                                        .equals(
                                                dto.getNozzleId()
                                        )
                        )
                        .findFirst()
                        .orElse(null);


        if (mapping == null) {
            return;
        }


        // ---------------------------------------------------------
        // DISPENSER
        // ---------------------------------------------------------

        if (mapping.getDispenser() != null) {

            dto.setDispenserId(
                    mapping.getDispenser().getId()
            );

            dto.setDispenserName(
                    mapping.getDispenser().getName()
            );
        }


        // ---------------------------------------------------------
        // NOZZLE
        // ---------------------------------------------------------

        if (mapping.getNozzle() != null) {

            dto.setNozzleId(
                    mapping.getNozzle().getId()
            );

            dto.setNozzleName(
                    mapping.getNozzle().getNozzleName()
            );

            dto.setNozzleNumber(
                    mapping.getNozzle().getNozzleNumber()
            );
        }


        // ---------------------------------------------------------
        // FUEL TYPE
        // ---------------------------------------------------------

        dto.setFuelType(
                mapping.getFuelType()
        );


        // ---------------------------------------------------------
        // TANK
        // ---------------------------------------------------------

        if (mapping.getTank() != null) {

            dto.setTankId(
                    mapping.getTank().getId()
            );

            dto.setTankName(
                    mapping.getTank().getName()
            );
        }
    }
}

