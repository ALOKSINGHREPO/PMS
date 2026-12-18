package com.pms.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pms.entity.FuelShiftPaymentSummaryEntity;

public interface FuelShiftPaymentSummaryRepository
        extends JpaRepository<FuelShiftPaymentSummaryEntity, Long> {

    Optional<FuelShiftPaymentSummaryEntity>
    findByTenantIdAndBranchIdAndShiftId(
            Long tenantId,
            Long branchId,
            Long shiftId
    );
}

