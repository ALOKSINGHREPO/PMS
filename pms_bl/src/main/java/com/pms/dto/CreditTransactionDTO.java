package com.pms.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class CreditTransactionDTO {

    private Long id;

    private Long tenantId;
    private Long branchId;

    private Long customerId;

    private String customerName;

    private String transactionType;

    private BigDecimal amount;

    private BigDecimal balanceBefore;

    private BigDecimal balanceAfter;

    private LocalDate transactionDate;

    private String referenceNo;

    private String remarks;

    private LocalDateTime createdAt;
}