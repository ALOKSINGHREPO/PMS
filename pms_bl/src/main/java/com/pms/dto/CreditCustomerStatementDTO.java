package com.pms.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreditCustomerStatementDTO {

    private Long tenantId;

    private Long branchId;

    private Long customerId;

    private String customerName;

    private LocalDate fromDate;

    private LocalDate toDate;

    /*
     * Balance before the first transaction
     * in the requested period.
     */
    private BigDecimal openingBalance;

    /*
     * Total CREDIT_SALE amount.
     */
    private BigDecimal totalCreditSales;

    /*
     * Total PAYMENT amount.
     */
    private BigDecimal totalPayments;

    /*
     * Final outstanding balance.
     */
    private BigDecimal closingBalance;

    /*
     * Number of transactions.
     */
    private Integer transactionCount;

    /*
     * Detailed statement rows.
     */
    private List<CreditCustomerStatementRowDTO> transactions;
}