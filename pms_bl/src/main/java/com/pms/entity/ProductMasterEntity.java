package com.pms.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.EnumType;
import javax.persistence.Enumerated;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.PreUpdate;
import javax.persistence.Table;

import com.pms.utility.ProductCategory;
import com.pms.utility.ProductStatus;

import lombok.Data;

@Data
@Entity
@Table(name = "product_master")
public class ProductMasterEntity {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "product_id")
	private Long productId;

	@Column(name = "tenant_id", nullable = false)
	private Long tenantId;

	@Column(name = "branch_id", nullable = false)
	private Long branchId;

	@Column(nullable = false, unique = true, length = 50)
	private String productCode;

	@Column(nullable = false, length = 100)
	private String productName;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false, length = 20)
	private ProductCategory category;

	@Column(name = "unit_of_measure", nullable = false, length = 20)
	private String unitOfMeasure;

	@Column(name = "unit_price", nullable = false, precision = 10, scale = 2)
	private BigDecimal unitPrice;

	@Column(name = "tax_rate", precision = 5, scale = 2)
	private BigDecimal taxRate = BigDecimal.ZERO;

	@Column(name = "opening_stock", precision = 5, scale = 2)
	private BigDecimal openingStock = BigDecimal.ZERO;

	@Column(name = "current_stock", precision = 5, scale = 2)
	private BigDecimal currentStock = BigDecimal.ZERO;

	@Column(name = "reorder_level", precision = 12, scale = 3)
	private BigDecimal reorderLevel = BigDecimal.ZERO;

	@Enumerated(EnumType.STRING)
	@Column(length = 20)
	private ProductStatus status = ProductStatus.ACTIVE;

	@Column(name = "created_at")
	private LocalDateTime createdAt = LocalDateTime.now();

	@Column(name = "updated_at")
	private LocalDateTime updatedAt = LocalDateTime.now();

	@PreUpdate
	public void preUpdate() {
		updatedAt = LocalDateTime.now();
	}

	// getters/setters ...
}