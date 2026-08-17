package com.pms.dto;

import java.math.BigDecimal;

public class PurchaseRequestDTO {
	public Long tenantId;
	public Long branchId;
	public Long productId;
	public BigDecimal quantity; // in product UoM
	public BigDecimal unitPrice; // purchase price (optional valuation)
	public String referenceNo;
	public String remarks;
}
