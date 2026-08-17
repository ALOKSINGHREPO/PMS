package com.pms.dto;

import java.math.BigDecimal;

public class ProductSaleRequestDTO {
	public Long tenantId;
	public Long branchId;
	public Long productId;
	public BigDecimal quantity;
	public BigDecimal unitPrice; // if null, use product master price
	public BigDecimal taxRate; // if null, use product master tax
	public String paymentMode;
	public String customerName;
	public String referenceNo;
}
