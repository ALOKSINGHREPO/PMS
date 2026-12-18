package com.pms.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class PaymentCommitmentDTO {

    private Long id;

    private Long tenantId;
    private Long branchId;

    private Long customerId;

    private String customerName;

    private BigDecimal promisedAmount;

    private LocalDate commitmentDate;

    private LocalDate dueDate;

    private String status;

    private BigDecimal paidAmount;

    private BigDecimal remainingAmount;

    private String remarks;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}