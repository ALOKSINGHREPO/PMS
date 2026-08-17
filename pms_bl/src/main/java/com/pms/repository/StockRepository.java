package com.pms.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pms.entity.StockLedgerEntity;

import java.util.List;

public interface StockRepository extends JpaRepository<StockLedgerEntity, Long> {

    List<StockLedgerEntity> findByTenantId(Long tenantId);

    List<StockLedgerEntity> findByTenantIdAndBranchId(Long tenantId, Long branchId);

    //StockLedgerEntity findByProductIdAndTenantIdAndBranchId(Long productId, Long tenantId, Long branchId);
    
    StockLedgerEntity findByProductIdAndTenantIdAndBranchId(Long productId, Long tenantId, Long branchId);
    
}
