package com.pms.service;

import java.math.BigDecimal;
import java.util.List;

import com.pms.dto.FuelShiftDTO;
import com.pms.dto.FuelShiftPaymentSummaryDTO;

public interface FuelShiftService {

    FuelShiftDTO startShift(
            FuelShiftDTO dto
    );

    FuelShiftDTO closeShift(
            Long tenantId,
            Long branchId,
            Long shiftId,
            BigDecimal closingMeter,
            String notes,
            BigDecimal expectedSalesAmount,
            BigDecimal cashCollected,
            BigDecimal upiCollected,
            BigDecimal cardCollected,
            BigDecimal creditCollected
    );

    List<FuelShiftDTO> getShifts(
            Long tenantId,
            Long branchId
    );

    FuelShiftDTO getById(
            Long tenantId,
            Long branchId,
            Long id
    );

  
}