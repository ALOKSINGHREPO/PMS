package com.pms.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class CreditCustomerTransactionDTO {

    private Long id;

    private Long tenantId;
    private Long branchId;

    private Long customerId;
    private String customerName;

    private String transactionType;

    private BigDecimal creditAmount;
    private BigDecimal debitAmount;
    private BigDecimal balance;

    private String referenceNo;
    private String remarks;

    private LocalDate dueDate;

    private LocalDateTime transactionDate;
    private LocalDateTime createdAt;
}