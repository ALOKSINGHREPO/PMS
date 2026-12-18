package com.pms.repository;

import com.pms.entity.CreditCustomerEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CreditCustomerRepository
        extends JpaRepository<CreditCustomerEntity, Long> {

    List<CreditCustomerEntity>
    findByTenantIdAndBranchId(
            Long tenantId,
            Long branchId
    );

    Optional<CreditCustomerEntity>
    findByIdAndTenantIdAndBranchId(
            Long id,
            Long tenantId,
            Long branchId
    );

    Optional<CreditCustomerEntity>
    findByTenantIdAndBranchIdAndCustomerCode(
            Long tenantId,
            Long branchId,
            String customerCode
    );

    List<CreditCustomerEntity>
    findByTenantIdAndBranchIdAndStatus(
            Long tenantId,
            Long branchId,
            String status
    );
}