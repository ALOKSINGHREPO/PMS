package com.pms.repository;

import com.pms.entity.CreditTransactionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface CreditTransactionRepository
        extends JpaRepository<CreditTransactionEntity, Long> {

    List<CreditTransactionEntity>
    findByCustomerIdAndTenantIdAndBranchIdOrderByTransactionDateDescIdDesc(
            Long customerId,
            Long tenantId,
            Long branchId
    );

    List<CreditTransactionEntity>
    findByCustomerIdAndTenantIdAndBranchIdAndTransactionDateBetweenOrderByTransactionDateAscIdAsc(
            Long customerId,
            Long tenantId,
            Long branchId,
            LocalDate fromDate,
            LocalDate toDate
    );

    List<CreditTransactionEntity>
    findByCustomerIdAndTenantIdAndBranchIdAndTransactionDateBeforeOrderByTransactionDateDescIdDesc(
            Long customerId,
            Long tenantId,
            Long branchId,
            LocalDate date
    );
}