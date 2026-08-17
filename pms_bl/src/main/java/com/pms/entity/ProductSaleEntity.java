package com.pms.entity;

import javax.persistence.*;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "product_sales")
public class ProductSaleEntity {
	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	@Column(name = "sale_id")
	private Long saleId;

	@Column(name = "tenant_id", nullable = false)
	private Long tenantId;

	@Column(name = "branch_id", nullable = false)
	private Long branchId;

	@Column(name = "product_id", nullable = false)
	private Long productId;

	@Column(name = "quantity", nullable = false, precision = 12, scale = 3)
	private BigDecimal quantity;

	@Column(name = "unit_price", nullable = false, precision = 10, scale = 2)
	private BigDecimal unitPrice;

	@Column(name = "tax_rate", precision = 5, scale = 2)
	private BigDecimal taxRate = BigDecimal.ZERO;

	@Column(name = "tax_amount", nullable = false, precision = 12, scale = 2)
	private BigDecimal taxAmount;
	
	@Column(name = "sub_total", nullable = false, precision = 12, scale = 2)
	private BigDecimal subTotal;
	
	@Column(name = "total_amount", nullable = false, precision = 12, scale = 2)
	private BigDecimal totalAmount;
	
	@Column(name = "payment_mode", length = 20)
	private String paymentMode;

	@Column(name = "customer_name", length = 100)
	private String customerName;

	@Column(name = "sale_time")
	private LocalDateTime saleTime = LocalDateTime.now();

	@Column(name = "reference_no", length = 50)
	private String referenceNo;
	
	@Column(name = "receipt_path", length = 50)
	private String refeiptPath;
	
	@Lob
	@Column(name = "receipt_pdf")
    private byte[] receiptPdf;

	public Long getId() {
		return saleId;
	}

	public void setId(Long id) {
		this.saleId = id;
	}

	public LocalDateTime getSaleDate() {
		return saleTime;
	}

	public void setSaleDate(LocalDateTime saleDate) {
		this.saleTime = saleDate;
	}

	public String getPaymentMethod() {
		return paymentMode;
	}

	public void setPaymentMethod(String paymentMethod) {
		this.paymentMode = paymentMethod;
	}

	// getters/setters ...
}
