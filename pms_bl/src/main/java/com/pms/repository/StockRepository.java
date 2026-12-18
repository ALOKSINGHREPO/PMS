package com.pms.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.pms.entity.StockLedgerEntity;

public interface StockRepository extends JpaRepository<StockLedgerEntity, Long> {

    List<StockLedgerEntity> findByTenantId(Long tenantId);

    List<StockLedgerEntity> findByTenantIdAndBranchId(
            Long tenantId,
            Long branchId);

    List<StockLedgerEntity> findByProductIdAndTenantIdAndBranchIdOrderByTransactionTimeAscLedgerIdAsc(
            Long productId,
            Long tenantId,
            Long branchId);

    StockLedgerEntity findByProductIdAndTenantIdAndBranchId(
            Long productId,
            Long tenantId,
            Long branchId);

    StockLedgerEntity findByLedgerIdAndTenantIdAndBranchId(
            Long ledgerId,
            Long tenantId,
            Long branchId);

    boolean existsByProductIdAndTenantIdAndBranchId(
            Long productId,
            Long tenantId,
            Long branchId);

    List<StockLedgerEntity> findByProductIdOrderByTransactionTimeAscLedgerIdAsc(
            Long productId);
}