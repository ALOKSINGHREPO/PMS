package com.pms.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pms.entity.FuelDispenserEntity;

public interface FuelDispenserRepository
        extends JpaRepository<FuelDispenserEntity, Long> {

    List<FuelDispenserEntity> findByTenantId(Long tenantId);

    List<FuelDispenserEntity> findByBranchId(Long branchId);

    List<FuelDispenserEntity> findByTenantIdAndBranchId(
            Long tenantId,
            Long branchId);

    List<FuelDispenserEntity> findByIdAndTenantIdAndBranchId(
            Long id,
            Long tenantId,
            Long branchId
    );


}
