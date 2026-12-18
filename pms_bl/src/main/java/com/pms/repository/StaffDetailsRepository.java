package com.pms.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.pms.entity.StaffDetailsEntity;

@Repository
public interface StaffDetailsRepository extends JpaRepository<StaffDetailsEntity, Long> {

    List<StaffDetailsEntity> findByTenantId(Long tenantId);
    List<StaffDetailsEntity> findByBranchId(Long branchId);
    List<StaffDetailsEntity> findByTeamId(Long teamId);
    List<StaffDetailsEntity> findByPositionId(Long positionId);
    // Get all active staff
    List<StaffDetailsEntity> findByIsActiveTrue();
    
    // Optional: Get active staff by tenant
    List<StaffDetailsEntity> findByTenantIdAndIsActiveTrue(Long tenantId);

    // Optional: Get active staff by branch
    List<StaffDetailsEntity> findByBranchIdAndIsActiveTrue(Long branchId);

    List<StaffDetailsEntity> findByIdAndTenantIdAndBranchId(
            Long id,
            Long tenantId,
            Long branchId
    );
}
