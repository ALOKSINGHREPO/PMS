package com.pms.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.Getter;
import lombok.Setter;
import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "credit_customer_transaction",
    indexes = {
        @Index(
            name = "idx_credit_transaction_customer",
            columnList = "customer_id"
        ),
        @Index(
            name = "idx_credit_transaction_tenant_branch_customer",
            columnList = "tenant_id, branch_id, customer_id"
        ),
        @Index(
            name = "idx_credit_transaction_date",
            columnList = "tenant_id, branch_id, transaction_date"
        )
    }
)
@Getter
@Setter
public class CreditTransactionEntity {

    // =========================================================
    // ID
    // =========================================================

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    // =========================================================
    // TENANT
    // =========================================================

    @Column(
        name = "tenant_id",
        nullable = false
    )
    private Long tenantId;


    // =========================================================
    // BRANCH
    // =========================================================

    @Column(
        name = "branch_id",
        nullable = false
    )
    private Long branchId;


    // =========================================================
    // CUSTOMER
    // =========================================================

    @Column(
        name = "customer_id",
        nullable = false
    )
    private Long customerId;


    /*
     * Actual JPA relationship.
     *
     * This uses the same customer_id column.
     *
     * insertable = false
     * updatable = false
     *
     * means customerId remains the value used
     * when creating transactions, while customer
     * is available for reading.
     */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(
        name = "customer_id",
        referencedColumnName = "id",
        insertable = false,
        updatable = false,
        foreignKey = @ForeignKey(
            name = "fk_credit_transaction_customer"
        )
    )
    private CreditCustomerEntity customer;


    // =========================================================
    // TRANSACTION TYPE
    // =========================================================

    @Column(
        name = "transaction_type",
        nullable = false,
        length = 30
    )
    private String transactionType;


    // =========================================================
    // AMOUNT
    // =========================================================

    @Column(
        name = "amount",
        nullable = false,
        precision = 15,
        scale = 2
    )
    private BigDecimal amount;


    // =========================================================
    // BALANCE BEFORE
    // =========================================================

    @Column(
        name = "balance_before",
        nullable = false,
        precision = 15,
        scale = 2
    )
    private BigDecimal balanceBefore;


    // =========================================================
    // BALANCE AFTER
    // =========================================================

    @Column(
        name = "balance_after",
        nullable = false,
        precision = 15,
        scale = 2
    )
    private BigDecimal balanceAfter;


    // =========================================================
    // TRANSACTION DATE
    // =========================================================

    @Column(
        name = "transaction_date",
        nullable = false
    )
    private LocalDate transactionDate;


    // =========================================================
    // REFERENCE
    // =========================================================

    @Column(
        name = "reference_no",
        length = 100
    )
    private String referenceNo;


    // =========================================================
    // REMARKS
    // =========================================================

    @Column(
        name = "remarks",
        length = 500
    )
    private String remarks;


    // =========================================================
    // CREATED AT
    // =========================================================

    @Column(
        name = "created_at",
        nullable = false
    )
    private LocalDateTime createdAt;


    // =========================================================
    // PRE PERSIST
    // =========================================================

    @PrePersist
    protected void onCreate() {

        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }

        if (transactionDate == null) {
            transactionDate = LocalDate.now();
        }

        if (amount == null) {
            amount = BigDecimal.ZERO;
        }

        if (balanceBefore == null) {
            balanceBefore = BigDecimal.ZERO;
        }

        if (balanceAfter == null) {
            balanceAfter = BigDecimal.ZERO;
        }
    }
}