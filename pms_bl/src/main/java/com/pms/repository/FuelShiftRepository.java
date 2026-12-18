package com.pms.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.pms.entity.FuelShiftEntity;

public interface FuelShiftRepository
        extends JpaRepository<FuelShiftEntity, Long> {

    List<FuelShiftEntity>
    findByTenantIdAndBranchIdOrderByStartedAtDesc(
            Long tenantId,
            Long branchId
    );

    Optional<FuelShiftEntity>
    findByIdAndTenantIdAndBranchId(
            Long id,
            Long tenantId,
            Long branchId
    );

    @Query("""
        SELECT s
        FROM FuelShiftEntity s
        WHERE s.tenantId = :tenantId
          AND s.branchId = :branchId
          AND s.nozzleId = :nozzleId
          AND s.status = 'OPEN'
    """)
    Optional<FuelShiftEntity> findOpenShiftByNozzle(
            @Param("tenantId") Long tenantId,
            @Param("branchId") Long branchId,
            @Param("nozzleId") Long nozzleId
    );

    @Query("""
        SELECT COUNT(s)
        FROM FuelShiftEntity s
        WHERE s.tenantId = :tenantId
          AND s.branchId = :branchId
          AND s.staffId = :staffId
          AND s.status = 'OPEN'
    """)
    long countOpenShiftsByStaff(
            @Param("tenantId") Long tenantId,
            @Param("branchId") Long branchId,
            @Param("staffId") Long staffId
    );
}