
package com.pms.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pms.entity.TankReconciliationEntity;

public interface TankReconciliationRepository
        extends JpaRepository<TankReconciliationEntity, Long> {

    // =========================================================
    // GET ALL
    // =========================================================

    List<TankReconciliationEntity>
    findByTenantIdAndBranchIdOrderByReconciliationDateDesc(
            Long tenantId,
            Long branchId
    );


    // =========================================================
    // GET BY DATE
    // =========================================================

    List<TankReconciliationEntity>
    findByTenantIdAndBranchIdAndReconciliationDateOrderByTankIdAsc(
            Long tenantId,
            Long branchId,
            LocalDate reconciliationDate
    );


    // =========================================================
    // GET BY TANK AND DATE
    // =========================================================

    Optional<TankReconciliationEntity>
    findByTenantIdAndBranchIdAndTankIdAndReconciliationDate(
            Long tenantId,
            Long branchId,
            Long tankId,
            LocalDate reconciliationDate
    );


    // =========================================================
    // GET BY TANK
    // =========================================================

    List<TankReconciliationEntity>
    findByTenantIdAndBranchIdAndTankIdOrderByReconciliationDateDesc(
            Long tenantId,
            Long branchId,
            Long tankId
    );


    // =========================================================
    // GET BY ID
    // =========================================================

    Optional<TankReconciliationEntity>
    findByIdAndTenantIdAndBranchId(
            Long id,
            Long tenantId,
            Long branchId
    );
}

