package com.pms.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pms.dto.FuelShiftDTO;
import com.pms.dto.FuelShiftPaymentSummaryDTO;
import com.pms.entity.FuelShiftEntity;
import com.pms.entity.FuelShiftPaymentSummaryEntity;
import com.pms.entity.FuelTankEntity;
import com.pms.entity.NozzleEntity;
import com.pms.MapStructMapper.FuelShiftMapper;
import com.pms.repository.FuelShiftPaymentSummaryRepository;
import com.pms.repository.FuelShiftRepository;
import com.pms.repository.FuelTankRepository;
import com.pms.repository.NozzleRepository;

@Service
public class FuelShiftServiceImpl implements FuelShiftService {

    @Autowired
    private FuelShiftRepository fuelShiftRepository;

    @Autowired
    private NozzleRepository nozzleRepository;

    @Autowired
    private FuelTankRepository fuelTankRepository;

    @Autowired
    private FuelShiftMapper fuelShiftMapper;

    /*
     * Used only for creating the payment summary
     * when a shift is closed.
     */
    @Autowired
    private FuelShiftPaymentSummaryRepository
            fuelShiftPaymentSummaryRepository;


    // =========================================================
    // START SHIFT
    // =========================================================

    @Override
    @Transactional
    public FuelShiftDTO startShift(FuelShiftDTO dto) {

        if (dto.getTenantId() == null) {
            throw new RuntimeException("Tenant ID is required");
        }

        if (dto.getBranchId() == null) {
            throw new RuntimeException("Branch ID is required");
        }

        if (dto.getStaffId() == null) {
            throw new RuntimeException("Staff is required");
        }

        if (dto.getNozzleId() == null) {
            throw new RuntimeException("Nozzle is required");
        }

        if (dto.getDispenserId() == null) {
            throw new RuntimeException("Dispenser is required");
        }

        if (dto.getOpeningMeter() == null) {
            throw new RuntimeException(
                    "Opening meter reading is required"
            );
        }

        if (dto.getOpeningMeter()
                .compareTo(BigDecimal.ZERO) < 0) {

            throw new RuntimeException(
                    "Opening meter cannot be negative"
            );
        }

        // ---------------------------------------------------------
        // CHECK EXISTING OPEN SHIFT
        // ---------------------------------------------------------

        if (fuelShiftRepository
                .findOpenShiftByNozzle(
                        dto.getTenantId(),
                        dto.getBranchId(),
                        dto.getNozzleId()
                )
                .isPresent()) {

            throw new RuntimeException(
                    "This nozzle already has an open shift"
            );
        }

        // ---------------------------------------------------------
        // VALIDATE NOZZLE
        // ---------------------------------------------------------

        NozzleEntity nozzle =
                nozzleRepository
                        .findById(dto.getNozzleId())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Nozzle not found"
                                )
                        );

        if (!dto.getTenantId()
                .equals(nozzle.getTenantId())) {

            throw new RuntimeException(
                    "Nozzle does not belong to tenant"
            );
        }

        if (!dto.getBranchId()
                .equals(nozzle.getBranchId())) {

            throw new RuntimeException(
                    "Nozzle does not belong to branch"
            );
        }

        // ---------------------------------------------------------
        // CREATE SHIFT
        // ---------------------------------------------------------

        FuelShiftEntity entity =
                new FuelShiftEntity();

        entity.setTenantId(dto.getTenantId());
        entity.setBranchId(dto.getBranchId());

        entity.setStaffId(dto.getStaffId());

        entity.setDispenserId(
                dto.getDispenserId()
        );

        entity.setNozzleId(
                dto.getNozzleId()
        );

        entity.setTankId(
                dto.getTankId()
        );

        entity.setFuelTypeId(
                dto.getFuelTypeId()
        );

        entity.setOpeningMeter(
                dto.getOpeningMeter()
        );

        entity.setStatus("OPEN");

        entity.setStartedAt(
                LocalDateTime.now()
        );

        entity.setNotes(
                dto.getNotes()
        );

        entity.setShiftNumber(
                generateShiftNumber(
                        dto.getBranchId()
                )
        );

        FuelShiftEntity saved =
                fuelShiftRepository.save(entity);

        return fuelShiftMapper.toDTO(saved);
    }


  
        // =========================================================
        // CLOSE SHIFT
        // =========================================================

        @Override
        @Transactional
        public FuelShiftDTO closeShift(
                Long tenantId,
                Long branchId,
                Long shiftId,
                BigDecimal closingMeter,
                String notes,
                BigDecimal expectedSalesAmount,
                BigDecimal cashCollected,
                BigDecimal upiCollected,
                BigDecimal cardCollected,
                BigDecimal creditCollected) {

        // ---------------------------------------------------------
        // FIND SHIFT
        // ---------------------------------------------------------

        FuelShiftEntity shift =
                fuelShiftRepository
                        .findByIdAndTenantIdAndBranchId(
                                shiftId,
                                tenantId,
                                branchId
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Fuel shift not found: "
                                                + shiftId
                                )
                        );

        // ---------------------------------------------------------
        // CHECK SHIFT STATUS
        // ---------------------------------------------------------

        if ("CLOSED".equalsIgnoreCase(
                shift.getStatus())) {

                throw new RuntimeException(
                        "Fuel shift is already closed."
                );
        }

        // ---------------------------------------------------------
        // VALIDATE CLOSING METER
        // ---------------------------------------------------------

        if (closingMeter == null) {

                throw new RuntimeException(
                        "Closing meter reading is required."
                );
        }

        if (shift.getOpeningMeter() == null) {

                throw new RuntimeException(
                        "Opening meter reading is missing."
                );
        }

        if (closingMeter.compareTo(
                shift.getOpeningMeter()) < 0) {

                throw new RuntimeException(
                        "Closing meter cannot be less than opening meter."
                );
        }

        // =========================================================
        // PAYMENT VALIDATION
        // =========================================================

        expectedSalesAmount =
                safeAmount(expectedSalesAmount);

        cashCollected =
                safeAmount(cashCollected);

        upiCollected =
                safeAmount(upiCollected);

        cardCollected =
                safeAmount(cardCollected);

        creditCollected =
                safeAmount(creditCollected);

        validateNonNegative(
                expectedSalesAmount,
                "Expected sales amount"
        );

        validateNonNegative(
                cashCollected,
                "Cash collected"
        );

        validateNonNegative(
                upiCollected,
                "UPI collected"
        );

        validateNonNegative(
                cardCollected,
                "Card collected"
        );

        validateNonNegative(
                creditCollected,
                "Credit collected"
        );

        // =========================================================
        // CALCULATE LITRES SOLD
        // =========================================================

        BigDecimal litresSold =
                closingMeter.subtract(
                        shift.getOpeningMeter()
                );

        // =========================================================
        // IMPORTANT:
        // DO NOT REDUCE MAIN TANK HERE
        //
        // Shift close only records/reconciles the dispenser meter.
        // Main tank inventory should be reduced when the actual
        // dispenser/fuel sale transaction is completed.
        // =========================================================

        // =========================================================
        // CALCULATE PAYMENT TOTAL
        // =========================================================

        BigDecimal totalCollected =
                cashCollected
                        .add(upiCollected)
                        .add(cardCollected)
                        .add(creditCollected);

        BigDecimal difference =
                totalCollected
                        .subtract(expectedSalesAmount);

        // =========================================================
        // UPDATE SHIFT
        // =========================================================

        shift.setClosingMeter(
                closingMeter
        );

        shift.setLitresSold(
                litresSold
        );

        shift.setStatus(
                "CLOSED"
        );

        shift.setClosedAt(
                LocalDateTime.now()
        );

        if (notes != null) {
                shift.setNotes(notes);
        }

        FuelShiftEntity saved =
                fuelShiftRepository.save(shift);

        // =========================================================
        // CREATE PAYMENT SUMMARY
        // =========================================================

        /*
        * One shift = one payment summary.
        *
        * We are NOT creating one record per customer.
        *
        * Example:
        *
        * Expected Sales = 250000
        * Cash           = 100000
        * UPI            = 80000
        * Card           = 50000
        * Credit         = 20000
        *
        * Total = 250000
        */

        FuelShiftPaymentSummaryEntity payment =
                new FuelShiftPaymentSummaryEntity();

        payment.setTenantId(
                tenantId
        );

        payment.setBranchId(
                branchId
        );

        payment.setShiftId(
                saved.getId()
        );

        payment.setExpectedSalesAmount(
                expectedSalesAmount
        );

        payment.setCashCollected(
                cashCollected
        );

        payment.setUpiCollected(
                upiCollected
        );

        payment.setCardCollected(
                cardCollected
        );

        payment.setCreditCollected(
                creditCollected
        );

        payment.setTotalCollected(
                totalCollected
        );

        payment.setDifferenceAmount(
                difference
        );

        payment.setNotes(
                notes
        );

        fuelShiftPaymentSummaryRepository.save(
                payment
        );

        // =========================================================
        // RETURN CLOSED SHIFT
        // =========================================================

        return fuelShiftMapper.toDTO(saved);
        }



    // =========================================================
    // GET ALL SHIFTS
    // =========================================================

    @Override
    public List<FuelShiftDTO> getShifts(
            Long tenantId,
            Long branchId) {

        return fuelShiftRepository
                .findByTenantIdAndBranchIdOrderByStartedAtDesc(
                        tenantId,
                        branchId
                )
                .stream()
                .map(fuelShiftMapper::toDTO)
                .collect(Collectors.toList());
    }


    // =========================================================
    // GET ONE SHIFT
    // =========================================================

    @Override
    public FuelShiftDTO getById(
            Long tenantId,
            Long branchId,
            Long id) {

        FuelShiftEntity entity =
                fuelShiftRepository
                        .findByIdAndTenantIdAndBranchId(
                                id,
                                tenantId,
                                branchId
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Shift not found"
                                )
                        );

        return fuelShiftMapper.toDTO(entity);
    }


    // =========================================================
    // SAFE PAYMENT AMOUNT
    // =========================================================

    private BigDecimal safeAmount(
            BigDecimal value) {

        return value == null
                ? BigDecimal.ZERO
                : value;
    }


    // =========================================================
    // PAYMENT VALIDATION
    // =========================================================

    private void validateNonNegative(
            BigDecimal value,
            String fieldName) {

        if (value.compareTo(
                BigDecimal.ZERO) < 0) {

            throw new RuntimeException(
                    fieldName +
                    " cannot be negative"
            );
        }
    }


    // =========================================================
    // GENERATE SHIFT NUMBER
    // =========================================================

    private String generateShiftNumber(
            Long branchId) {

        String timestamp =
                LocalDateTime.now()
                        .format(
                                DateTimeFormatter.ofPattern(
                                        "yyyyMMddHHmmss"
                                )
                        );

        return "SHIFT-"
                + branchId
                + "-"
                + timestamp;
    }


  
}

