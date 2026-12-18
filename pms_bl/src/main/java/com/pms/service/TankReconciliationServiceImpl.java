package com.pms.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pms.MapStructMapper.TankReconciliationMapper;
import com.pms.dto.TankReconciliationDTO;
import com.pms.entity.TankReconciliationEntity;
import com.pms.repository.TankReconciliationRepository;

@Service
public class TankReconciliationServiceImpl
        implements TankReconciliationService {

    @Autowired
    private TankReconciliationRepository tankReconciliationRepository;

    @Autowired
    private TankReconciliationMapper tankReconciliationMapper;

    @Override
        public List<TankReconciliationDTO> getAll(
                Long tenantId,
                Long branchId) {

        return tankReconciliationRepository
                .findByTenantIdAndBranchIdOrderByReconciliationDateDesc(
                        tenantId,
                        branchId
                )
                .stream()
                .map(tankReconciliationMapper::toDTO)
                .collect(Collectors.toList());
        }


    // =========================================================
    // CREATE
    // =========================================================

    @Override
    @Transactional
    public TankReconciliationDTO create(
            TankReconciliationDTO dto) {

        validateCreate(dto);

        BigDecimal openingStock =
                safeAmount(dto.getOpeningStock());

        BigDecimal purchases =
                safeAmount(dto.getPurchases());

        BigDecimal dispenserLitres =
                safeAmount(dto.getDispenserLitres());

        BigDecimal actualClosingStock =
                safeAmount(dto.getActualClosingStock());


        // Opening + Purchases - Dispenser Sales
        BigDecimal expectedClosingStock =
                openingStock
                        .add(purchases)
                        .subtract(dispenserLitres);


        // Actual - Expected
        BigDecimal varianceLitres =
                actualClosingStock
                        .subtract(expectedClosingStock);


        // Variance %
        BigDecimal variancePercentage =
                calculateVariancePercentage(
                        varianceLitres,
                        expectedClosingStock
                );


        // Status
        String status =
                calculateStatus(varianceLitres);


        // DTO -> Entity
        TankReconciliationEntity entity =
                tankReconciliationMapper.toEntity(dto);


        // Calculated fields
        entity.setOpeningStock(openingStock);
        entity.setPurchases(purchases);
        entity.setDispenserLitres(dispenserLitres);

        entity.setExpectedClosingStock(
                expectedClosingStock
        );

        entity.setActualClosingStock(
                actualClosingStock
        );

        entity.setVarianceLitres(
                varianceLitres
        );

        entity.setVariancePercentage(
                variancePercentage
        );

        entity.setStatus(
                status
        );


        TankReconciliationEntity saved =
                tankReconciliationRepository.save(
                        entity
                );


        return tankReconciliationMapper.toDTO(
                saved
        );
    }


    // =========================================================
    // GET BY ID
    // =========================================================

    @Override
    public TankReconciliationDTO getById(
            Long tenantId,
            Long branchId,
            Long id) {

        TankReconciliationEntity entity =
                tankReconciliationRepository
                        .findByIdAndTenantIdAndBranchId(
                                id,
                                tenantId,
                                branchId
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Tank reconciliation not found: "
                                                + id
                                )
                        );

        return tankReconciliationMapper.toDTO(
                entity
        );
    }


    // =========================================================
    // GET BY DATE
    // =========================================================

    @Override
    public List<TankReconciliationDTO> getByDate(
            Long tenantId,
            Long branchId,
            LocalDate reconciliationDate) {

        return tankReconciliationRepository
                .findByTenantIdAndBranchIdAndReconciliationDateOrderByTankIdAsc(
                        tenantId,
                        branchId,
                        reconciliationDate
                )
                .stream()
                .map(tankReconciliationMapper::toDTO)
                .collect(Collectors.toList());
    }


    // =========================================================
    // GET BY TANK
    // =========================================================

    @Override
    public List<TankReconciliationDTO> getByTank(
            Long tenantId,
            Long branchId,
            Long tankId) {

        return tankReconciliationRepository
                .findByTenantIdAndBranchIdAndTankIdOrderByReconciliationDateDesc(
                        tenantId,
                        branchId,
                        tankId
                )
                .stream()
                .map(tankReconciliationMapper::toDTO)
                .collect(Collectors.toList());
    }


    // =========================================================
    // UPDATE
    // =========================================================

    @Override
    @Transactional
    public TankReconciliationDTO update(
            Long tenantId,
            Long branchId,
            Long id,
            TankReconciliationDTO dto) {

        if (dto == null) {
            throw new RuntimeException(
                    "Tank reconciliation data is required"
            );
        }

        if (dto.getTankId() == null) {
            throw new RuntimeException(
                    "Tank ID is required"
            );
        }

        if (dto.getReconciliationDate() == null) {
            throw new RuntimeException(
                    "Reconciliation date is required"
            );
        }


        TankReconciliationEntity entity =
                tankReconciliationRepository
                        .findByIdAndTenantIdAndBranchId(
                                id,
                                tenantId,
                                branchId
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Tank reconciliation not found: "
                                                + id
                                )
                        );


        BigDecimal openingStock =
                safeAmount(dto.getOpeningStock());

        BigDecimal purchases =
                safeAmount(dto.getPurchases());

        BigDecimal dispenserLitres =
                safeAmount(dto.getDispenserLitres());

        BigDecimal actualClosingStock =
                safeAmount(dto.getActualClosingStock());


        validateNonNegative(
                openingStock,
                "Opening stock"
        );

        validateNonNegative(
                purchases,
                "Purchases"
        );

        validateNonNegative(
                dispenserLitres,
                "Dispenser litres"
        );

        validateNonNegative(
                actualClosingStock,
                "Actual closing stock"
        );


        // =====================================================
        // RECALCULATE
        // =====================================================

        BigDecimal expectedClosingStock =
                openingStock
                        .add(purchases)
                        .subtract(dispenserLitres);


        BigDecimal varianceLitres =
                actualClosingStock
                        .subtract(expectedClosingStock);


        BigDecimal variancePercentage =
                calculateVariancePercentage(
                        varianceLitres,
                        expectedClosingStock
                );


        String status =
                calculateStatus(
                        varianceLitres
                );


        // =====================================================
        // UPDATE ENTITY
        // =====================================================

        entity.setTankId(
                dto.getTankId()
        );

        entity.setReconciliationDate(
                dto.getReconciliationDate()
        );

        entity.setOpeningStock(
                openingStock
        );

        entity.setPurchases(
                purchases
        );

        entity.setDispenserLitres(
                dispenserLitres
        );

        entity.setExpectedClosingStock(
                expectedClosingStock
        );

        entity.setActualClosingStock(
                actualClosingStock
        );

        entity.setVarianceLitres(
                varianceLitres
        );

        entity.setVariancePercentage(
                variancePercentage
        );

        entity.setStatus(
                status
        );

        entity.setNotes(
                dto.getNotes()
        );


        TankReconciliationEntity saved =
                tankReconciliationRepository.save(
                        entity
                );


        return tankReconciliationMapper.toDTO(
                saved
        );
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

        TankReconciliationEntity entity =
                tankReconciliationRepository
                        .findByIdAndTenantIdAndBranchId(
                                id,
                                tenantId,
                                branchId
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Tank reconciliation not found: "
                                                + id
                                )
                        );

        tankReconciliationRepository.delete(
                entity
        );
    }


    // =========================================================
    // VALIDATION
    // =========================================================

    private void validateCreate(
            TankReconciliationDTO dto) {

        if (dto == null) {
            throw new RuntimeException(
                    "Tank reconciliation data is required"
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

        if (dto.getTankId() == null) {
            throw new RuntimeException(
                    "Tank ID is required"
            );
        }

        if (dto.getReconciliationDate() == null) {
            throw new RuntimeException(
                    "Reconciliation date is required"
            );
        }

        validateNonNegative(
                dto.getOpeningStock(),
                "Opening stock"
        );

        validateNonNegative(
                dto.getPurchases(),
                "Purchases"
        );

        validateNonNegative(
                dto.getDispenserLitres(),
                "Dispenser litres"
        );

        validateNonNegative(
                dto.getActualClosingStock(),
                "Actual closing stock"
        );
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
                    fieldName +
                    " cannot be negative"
            );
        }
    }


    // =========================================================
    // VARIANCE %
    // =========================================================

    private BigDecimal calculateVariancePercentage(
            BigDecimal varianceLitres,
            BigDecimal expectedClosingStock) {

        if (expectedClosingStock == null ||
                expectedClosingStock.compareTo(
                        BigDecimal.ZERO
                ) == 0) {

            return BigDecimal.ZERO;
        }

        return varianceLitres
                .divide(
                        expectedClosingStock,
                        6,
                        RoundingMode.HALF_UP
                )
                .multiply(
                        BigDecimal.valueOf(100)
                )
                .setScale(
                        2,
                        RoundingMode.HALF_UP
                );
    }


    // =========================================================
    // STATUS
    // =========================================================

    private String calculateStatus(
            BigDecimal varianceLitres) {

        if (varianceLitres == null) {
            return "RECONCILED";
        }

        if (varianceLitres.compareTo(
                BigDecimal.ZERO
        ) == 0) {

            return "RECONCILED";
        }

        return "VARIANCE";
    }
}