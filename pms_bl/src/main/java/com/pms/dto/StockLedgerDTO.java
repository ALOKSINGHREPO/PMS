package com.pms.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.pms.utility.StockTransactionType;

import lombok.Data;
import lombok.ToString;

@Data
@ToString
public class StockLedgerDTO {
	

	private Long ledgerId;   // <-- Added primary key field
	
	private Long tenantId;

	private Long branchId;

	private Long productId;
	
	private String productName;

	private StockTransactionType transactionType;
	
	private BigDecimal inQuantity;

	private BigDecimal outQuantity;

	private BigDecimal balance; // ALWAYS positive; service will add/subtract

	private BigDecimal unitPrice;

	private String referenceNo;

	private String remarks;

	private LocalDateTime transactionTime = LocalDateTime.now();

	private BigDecimal reorderLevel;
	
	public boolean isEmpty() {
		// TODO Auto-generated method stub
		return false;
	}

	// getters/setters ...
}
