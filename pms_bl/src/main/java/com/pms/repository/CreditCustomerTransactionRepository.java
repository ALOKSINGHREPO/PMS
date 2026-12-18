package com.pms.repository;

import com.pms.entity.CreditCustomerTransactionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CreditCustomerTransactionRepository
        extends JpaRepository<
                CreditCustomerTransactionEntity,
                Long> {

    List<CreditCustomerTransactionEntity>
    findByCustomerIdAndTenantIdAndBranchIdOrderByTransactionDateAsc(
            Long customerId,
            Long tenantId,
            Long branchId);

    List<CreditCustomerTransactionEntity>
    findByCustomerIdAndTenantIdAndBranchIdAndTransactionTypeOrderByTransactionDateAsc(
            Long customerId,
            Long tenantId,
            Long branchId,
            String transactionType);
}