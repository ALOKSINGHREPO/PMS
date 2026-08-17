package com.pms.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pms.entity.FuelTankEntity;

public interface FuelTankRepository extends JpaRepository<FuelTankEntity, Long> {
    List<FuelTankEntity> findByBranchIdAndTenantId(Long branchId, Long tenantId);
}