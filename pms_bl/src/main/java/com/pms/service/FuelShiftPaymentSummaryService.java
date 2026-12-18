package com.pms.service;

import java.util.Optional;

import com.pms.dto.FuelShiftPaymentSummaryDTO;

public interface FuelShiftPaymentSummaryService {

    Optional<FuelShiftPaymentSummaryDTO> getByShiftId(
            Long tenantId,
            Long branchId,
            Long shiftId
    );
}