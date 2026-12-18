package com.pms.repository;

import com.pms.entity.NozzleEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NozzleRepository extends JpaRepository<NozzleEntity, Long> {
    List<NozzleEntity> findByTenantId(Long tenantId);
    List<NozzleEntity> findByBranchId(Long branchId);
    List<NozzleEntity> findByDispenserId(Long dispenserId);
    List<NozzleEntity> findByTankId(Long tankId);
}
