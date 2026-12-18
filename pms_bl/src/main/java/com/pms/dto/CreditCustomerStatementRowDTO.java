package com.pms.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreditCustomerStatementRowDTO {

    private Long id;

    private LocalDate transactionDate;

    private String transactionType;

    /*
     * CREDIT_SALE = debit
     * PAYMENT = credit
     */
    private BigDecimal debit;

    private BigDecimal credit;

    private BigDecimal amount;

    private BigDecimal balanceBefore;

    private BigDecimal balanceAfter;

    private String referenceNo;

    private String remarks;
}