
package com.pms.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.pms.entity.DispenserReconciliationEntity;

@Repository
public interface DispenserReconciliationRepository
        extends JpaRepository<DispenserReconciliationEntity, Long> {

    // =========================================================
    // GET BY ID
    // =========================================================

    Optional<DispenserReconciliationEntity>
    findByIdAndTenantIdAndBranchId(
            Long id,
            Long tenantId,
            Long branchId
    );


    // =========================================================
    // GET ALL
    // =========================================================

    List<DispenserReconciliationEntity>
    findByTenantIdAndBranchIdOrderByReconciliationDateDesc(
            Long tenantId,
            Long branchId
    );


    // =========================================================
    // GET BY DATE
    // =========================================================

    List<DispenserReconciliationEntity>
    findByTenantIdAndBranchIdAndReconciliationDateOrderByDispenserIdAsc(
            Long tenantId,
            Long branchId,
            LocalDate reconciliationDate
    );

     List<DispenserReconciliationEntity> findByTenantIdAndBranchId(
            Long tenantId,
            Long branchId
    );
}
