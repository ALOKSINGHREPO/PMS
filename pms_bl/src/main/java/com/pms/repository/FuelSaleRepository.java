package com.pms.repository;


import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.pms.entity.FuelSaleEntity;


@Repository
public interface FuelSaleRepository extends JpaRepository<FuelSaleEntity, Long> {

    // Get all sales for a specific branch
    List<FuelSaleEntity> findByBranchId(Long branchId);

    // Get all sales for a specific staff
    List<FuelSaleEntity> findByStaffId(Long staffId);

    // Get all sales for a specific dispenser
    List<FuelSaleEntity> findByDispenserId(Long dispenserId);

    // Get sales for a branch within a date range
    List<FuelSaleEntity> findByBranchIdAndSaleDateBetween(Long branchId, LocalDateTime from, LocalDateTime to);

    // Get sales for a tenant across all branches
    List<FuelSaleEntity> findByTenantId(Long tenantId);

    // Get sales by fuel type
    List<FuelSaleEntity> findByFuelTypeId(Long fuelTypeId);

    // Tenant-aware methods
    List<FuelSaleEntity> findByTenantIdAndBranchId(Long tenantId, Long branchId);
    
    List<FuelSaleEntity> findByTenantIdAndBranchIdAndSaleDateBetween(Long tenantId, Long branchId, LocalDateTime from, LocalDateTime to);
}
