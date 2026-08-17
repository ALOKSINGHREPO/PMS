package com.pms.repository;

import com.pms.entity.StockLedgerEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface ProductStockLedgerRepository extends JpaRepository<StockLedgerEntity, Long> {
	List<StockLedgerEntity> findByTenantIdAndBranchIdAndProductIdAndTransactionTimeBetween(Long tenantId, Long branchId,
			Long productId, LocalDateTime start, LocalDateTime end);

	List<StockLedgerEntity> findByTenantIdAndBranchIdAndProductId(Long tenantId, Long branchId, Long productId);
}
