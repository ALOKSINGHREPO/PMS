package com.pms.repository;

import com.pms.entity.CreditCustomerCommitmentEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface CreditCustomerCommitmentRepository
        extends JpaRepository<CreditCustomerCommitmentEntity, Long> {

    Optional<CreditCustomerCommitmentEntity>
    findByIdAndTenantIdAndBranchId(
            Long id,
            Long tenantId,
            Long branchId
    );

    List<CreditCustomerCommitmentEntity>
    findByCustomerIdAndTenantIdAndBranchIdOrderByDueDateAscIdDesc(
            Long customerId,
            Long tenantId,
            Long branchId
    );

    List<CreditCustomerCommitmentEntity>
    findByTenantIdAndBranchIdAndStatusOrderByDueDateAsc(
            Long tenantId,
            Long branchId,
            String status
    );

    List<CreditCustomerCommitmentEntity>
    findByTenantIdAndBranchIdAndDueDateBeforeAndStatusIn(
            Long tenantId,
            Long branchId,
            LocalDate date,
            List<String> statuses
    );
}