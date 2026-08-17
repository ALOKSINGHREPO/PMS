package com.pms.dto;

import java.math.BigDecimal;

import com.pms.utility.ProductCategory;
import com.pms.utility.ProductStatus;

import lombok.Data;

@Data
public class ProductMasterDTO {

	private Long productId;
	
	private Long tenantId;
	
	private Long branchId;
	
	private String productCode;

	private String productName;

	private ProductCategory category; // FUEL, LUBRICANT, OTHER

	private String unitOfMeasure; // Litre, Piece

	private BigDecimal unitPrice;

	private BigDecimal taxRate;

	private BigDecimal openingStock;

	private BigDecimal currentStock;

	private BigDecimal reorderLevel;

	private Long tankId; // Nullable for non-fuel items

	private ProductStatus status; // ACTIVE, INACTIVE

}
