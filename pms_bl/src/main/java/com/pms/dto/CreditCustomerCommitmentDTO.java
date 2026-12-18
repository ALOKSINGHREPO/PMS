package com.pms.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class CreditCustomerCommitmentDTO {

    private Long id;

    private Long tenantId;

    private Long branchId;

    private Long customerId;

    private String customerName;

    private LocalDate commitmentDate;

    private LocalDate dueDate;

    private BigDecimal amount;

    private BigDecimal paidAmount;

    private BigDecimal remainingAmount;

    private String status;

    private String referenceNo;

    private String remarks;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;
}