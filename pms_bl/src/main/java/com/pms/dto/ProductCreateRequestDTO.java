package com.pms.dto;

import com.pms.utility.ProductCategory;
import java.math.BigDecimal;

public class ProductCreateRequestDTO {
	public Long tenantId;
	public Long branchId;
	public String productCode;
	public String productName;
	public ProductCategory category;
	public String unitOfMeasure;
	public BigDecimal unitPrice;
	public BigDecimal taxRate;
	public BigDecimal reorderLevel;
}
