package com.pms.service;

import com.pms.dto.PurchaseRequestDTO;
import com.pms.dto.ProductSaleRequestDTO;
import com.pms.entity.*;
import com.pms.repository.ProductMasterRepository;
import com.pms.repository.ProductSaleRepository;
import com.pms.repository.ProductStockLedgerRepository;
import com.pms.service.ProductStockService;
import com.pms.utility.StockTransactionType;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class ProductStockServiceImpl implements ProductStockService {

	@Autowired
	private  ProductMasterRepository productRepo;
	
	@Autowired
	private  ProductStockLedgerRepository ledgerRepo;
	
	@Autowired
	private  ProductSaleRepository saleRepo;



	@Override
	public StockLedgerEntity purchase(PurchaseRequestDTO r) {
		ProductMasterEntity p = productRepo.findById(r.productId)
				.orElseThrow(() -> new IllegalArgumentException("Product not found"));

		// Optional: validate tenant/branch matches product
		if (!p.getTenantId().equals(r.tenantId) || !p.getBranchId().equals(r.branchId)) {
			throw new IllegalArgumentException("Tenant/Branch mismatch for product");
		}

		StockLedgerEntity entry = new StockLedgerEntity();
		entry.setTenantId(r.tenantId);
		entry.setBranchId(r.branchId);
		entry.setProductId(r.productId);
		entry.setTransactionType(StockTransactionType.PURCHASE);
		entry.setBalance(r.quantity.abs()); // positive
		entry.setUnitPrice(r.unitPrice);
		entry.setReferenceNo(r.referenceNo);
		entry.setRemarks(r.remarks);
		entry.setTransactionTime(LocalDateTime.now());
		return ledgerRepo.save(entry);
	}

	@Override
	public ProductSaleEntity sell(ProductSaleRequestDTO r) {
		ProductMasterEntity p = productRepo.findById(r.productId)
				.orElseThrow(() -> new IllegalArgumentException("Product not found"));

		if (!p.getTenantId().equals(r.tenantId) || !p.getBranchId().equals(r.branchId)) {
			throw new IllegalArgumentException("Tenant/Branch mismatch for product");
		}

		BigDecimal unitPrice = (r.unitPrice != null) ? r.unitPrice : p.getUnitPrice();
		BigDecimal taxRate = (r.taxRate != null) ? r.taxRate
				: (p.getTaxRate() == null ? BigDecimal.ZERO : p.getTaxRate());

		BigDecimal subtotal = unitPrice.multiply(r.quantity);
		BigDecimal taxAmt = subtotal.multiply(taxRate).divide(new BigDecimal("100"));
		BigDecimal total = subtotal.add(taxAmt);

		// 1) Create sale
		ProductSaleEntity s = new ProductSaleEntity();
		s.setTenantId(r.tenantId);
		s.setBranchId(r.branchId);
		s.setProductId(r.productId);
		s.setQuantity(r.quantity.abs()); // always positive
		s.setUnitPrice(unitPrice);
		s.setTaxRate(taxRate);
		s.setTotalAmount(total);
		s.setPaymentMode(r.paymentMode);
		s.setCustomerName(r.customerName);
		s.setReferenceNo(r.referenceNo);
		s.setSaleTime(LocalDateTime.now());
		s = saleRepo.save(s);

		// 2) Ledger entry (SALE)
		StockLedgerEntity l = new StockLedgerEntity();
		l.setTenantId(r.tenantId);
		l.setBranchId(r.branchId);
		l.setProductId(r.productId);
		l.setTransactionType(StockTransactionType.SALE);
		l.setBalance(r.quantity.abs()); // store positive; consumption is inferred by type
		l.setUnitPrice(unitPrice);
		l.setReferenceNo("SALE-" + s.getSaleId());
		l.setRemarks("Sale");
		l.setTransactionTime(LocalDateTime.now());
		ledgerRepo.save(l);

		return s;
	}

	@Override
	@Transactional(readOnly = true)
	public List<StockLedgerEntity> ledger(Long tenantId, Long branchId, Long productId, LocalDateTime from,
			LocalDateTime to) {
		if (from == null || to == null) {
			return ledgerRepo.findByTenantIdAndBranchIdAndProductId(tenantId, branchId, productId);
		}
		return ledgerRepo.findByTenantIdAndBranchIdAndProductIdAndTransactionTimeBetween(tenantId, branchId, productId,
				from, to);
	}
}
