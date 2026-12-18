package com.pms.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import javax.persistence.LockModeType;
import java.util.Optional;

import com.pms.entity.FuelTankEntity;

public interface FuelTankRepository extends JpaRepository<FuelTankEntity, Long> {
    @Override
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    Optional<FuelTankEntity> findById(Long id);
    List<FuelTankEntity> findByBranchIdAndTenantId(Long branchId, Long tenantId);
    List<FuelTankEntity> findByIdAndTenantIdAndBranchId(
            Long id,
            Long tenantId,
            Long branchId
    );
}