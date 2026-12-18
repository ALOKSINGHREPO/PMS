package com.pms.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import javax.persistence.Column;
import javax.persistence.Lob;

import lombok.Data;

@Data
public class ProductSaleDTO {

	private Long saleId;

    private Long tenantId;

    private Long branchId;

    private Long productId;

    private BigDecimal quantity;

    private BigDecimal unitPrice;

    private BigDecimal taxRate = BigDecimal.ZERO;

    private BigDecimal discount = BigDecimal.ZERO;

    private BigDecimal taxAmount;

    private BigDecimal subTotal;

    private BigDecimal totalAmount;

    private String paymentMode;

    private String paymentMethod;

    private Long staffId;

    private String customerName;

    private LocalDateTime saleTime = LocalDateTime.now();

    private String referenceNo;

    private String receiptPath;

    @Lob
    private byte[] receiptPdf;
}
