package com.pms.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import lombok.Data;
import lombok.ToString;

@Data
@ToString
public class FuelSaleDTO {
	
	private Long id;

	private Long tenantId;
	private Long branchId;
	private Long dispenserId;
	private Long nozzleId; // Added for nozzle-based sales
	private Long staffId;
	private Long fuelTypeId;

	private LocalDateTime saleDate;
	private BigDecimal quantity; // Liters sold - using BigDecimal for precision
	private BigDecimal pricePerLiter; // Price at sale time - using BigDecimal for precision

	private BigDecimal totalAmount; // quantity * pricePerLiter (generated in DB) - using BigDecimal for precision

	private BigDecimal openingStock; // Stock before sale - using BigDecimal for precision
	private BigDecimal closingStock; // Stock after sale - using BigDecimal for precision

	private String paymentMethod;

	private LocalDateTime createdAt;
	private LocalDateTime updatedAt;
}