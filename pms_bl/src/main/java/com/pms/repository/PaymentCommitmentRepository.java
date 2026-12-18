package com.pms.repository;

import com.pms.entity.PaymentCommitmentEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface PaymentCommitmentRepository
        extends JpaRepository<PaymentCommitmentEntity, Long> {

    List<PaymentCommitmentEntity>
    findByTenantIdAndBranchIdOrderByDueDateAsc(
            Long tenantId,
            Long branchId
    );

    List<PaymentCommitmentEntity>
    findByTenantIdAndBranchIdAndStatusOrderByDueDateAsc(
            Long tenantId,
            Long branchId,
            String status
    );

    List<PaymentCommitmentEntity>
    findByTenantIdAndBranchIdAndDueDateBetweenAndStatusNot(
            Long tenantId,
            Long branchId,
            LocalDate from,
            LocalDate to,
            String status
    );
}