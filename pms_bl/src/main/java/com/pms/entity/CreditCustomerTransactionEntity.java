package com.pms.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(
    name = "credit_customer_transaction",
    indexes = {

        @Index(
            name = "idx_credit_transaction_customer",
            columnList = "tenant_id,branch_id,customer_id"
        ),

        @Index(
            name = "idx_credit_transaction_date",
            columnList = "tenant_id,branch_id,transaction_date"
        ),

        @Index(
            name = "idx_credit_transaction_type",
            columnList = "tenant_id,branch_id,transaction_type"
        )
    }
)
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreditCustomerTransactionEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "tenant_id", nullable = false)
    private Long tenantId;

    @Column(name = "branch_id", nullable = false)
    private Long branchId;

    @Column(name = "customer_id", nullable = false)
    private Long customerId;

    /*
     * Examples:
     *
     * OPENING_BALANCE
     * CREDIT_SALE
     * PAYMENT
     * ADJUSTMENT
     */
    @Column(
        name = "transaction_type",
        nullable = false,
        length = 30
    )
    private String transactionType;

    @Column(
        name = "amount",
        precision = 15,
        scale = 2,
        nullable = false
    )
    private BigDecimal amount = BigDecimal.ZERO;

    @Column(
        name = "balance_before",
        precision = 15,
        scale = 2,
        nullable = false
    )
    private BigDecimal balanceBefore = BigDecimal.ZERO;

    @Column(
        name = "balance_after",
        precision = 15,
        scale = 2,
        nullable = false
    )
    private BigDecimal balanceAfter = BigDecimal.ZERO;

    @Column(name = "transaction_date", nullable = false)
    private LocalDate transactionDate;

    @Column(
        name = "reference_no",
        length = 100
    )
    private String referenceNo;

    @Column(
        name = "remarks",
        length = 500
    )
    private String remarks;

    @Column(name = "created_at", nullable = false)
    private java.time.LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {

        if (amount == null) {
            amount = BigDecimal.ZERO;
        }

        if (balanceBefore == null) {
            balanceBefore = BigDecimal.ZERO;
        }

        if (balanceAfter == null) {
            balanceAfter = BigDecimal.ZERO;
        }

        if (transactionDate == null) {
            transactionDate = LocalDate.now();
        }

        if (createdAt == null) {
            createdAt = java.time.LocalDateTime.now();
        }
    }
}