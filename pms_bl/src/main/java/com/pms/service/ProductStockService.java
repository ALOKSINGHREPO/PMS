package com.pms.service;

import com.pms.dto.PurchaseRequestDTO;
import com.pms.dto.ProductSaleRequestDTO;
import com.pms.entity.ProductSaleEntity;
import com.pms.entity.StockLedgerEntity;

import java.time.LocalDateTime;
import java.util.List;

public interface ProductStockService {
	StockLedgerEntity purchase(PurchaseRequestDTO req); // increases stock (ledger only)

	ProductSaleEntity sell(ProductSaleRequestDTO req); // records sale + ledger (decreases stock)

	List<StockLedgerEntity> ledger(Long tenantId, Long branchId, Long productId, LocalDateTime from, LocalDateTime to);
}
