package com.pms.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "credit_customer_commitment",
    indexes = {

        @Index(
            name = "idx_commitment_customer",
            columnList = "customer_id"
        ),

        @Index(
            name = "idx_commitment_tenant_branch_customer",
            columnList = "tenant_id,branch_id,customer_id"
        ),

        @Index(
            name = "idx_commitment_due_date",
            columnList = "tenant_id,branch_id,due_date"
        ),

        @Index(
            name = "idx_commitment_status",
            columnList = "tenant_id,branch_id,status"
        )
    }
)
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreditCustomerCommitmentEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(
        name = "tenant_id",
        nullable = false
    )
    private Long tenantId;

    @Column(
        name = "branch_id",
        nullable = false
    )
    private Long branchId;

    @Column(
        name = "customer_id",
        nullable = false
    )
    private Long customerId;

    @Column(
        name = "commitment_date",
        nullable = false
    )
    private LocalDate commitmentDate;

    @Column(
        name = "due_date",
        nullable = false
    )
    private LocalDate dueDate;

    @Column(
        name = "amount",
        precision = 15,
        scale = 2,
        nullable = false
    )
    private BigDecimal amount = BigDecimal.ZERO;

    @Column(
        name = "paid_amount",
        precision = 15,
        scale = 2,
        nullable = false
    )
    private BigDecimal paidAmount = BigDecimal.ZERO;

    @Column(
        name = "remaining_amount",
        precision = 15,
        scale = 2,
        nullable = false
    )
    private BigDecimal remainingAmount = BigDecimal.ZERO;

    @Column(
        name = "status",
        nullable = false,
        length = 20
    )
    private String status = "PENDING";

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

    @Column(
        name = "created_at",
        nullable = false
    )
    private LocalDateTime createdAt;

    @Column(
        name = "updated_at",
        nullable = false
    )
    private LocalDateTime updatedAt;

    @PrePersist
    public void prePersist() {

        LocalDateTime now = LocalDateTime.now();

        if (createdAt == null) {
            createdAt = now;
        }

        if (updatedAt == null) {
            updatedAt = now;
        }

        if (commitmentDate == null) {
            commitmentDate = LocalDate.now();
        }

        if (amount == null) {
            amount = BigDecimal.ZERO;
        }

        if (paidAmount == null) {
            paidAmount = BigDecimal.ZERO;
        }

        if (remainingAmount == null) {
            remainingAmount = amount.subtract(paidAmount);
        }

        if (status == null) {
            status = "PENDING";
        }
    }

    @PreUpdate
    public void preUpdate() {

        updatedAt = LocalDateTime.now();

        if (amount == null) {
            amount = BigDecimal.ZERO;
        }

        if (paidAmount == null) {
            paidAmount = BigDecimal.ZERO;
        }

        remainingAmount =
            amount.subtract(paidAmount);

        if (remainingAmount.signum() < 0) {
            remainingAmount = BigDecimal.ZERO;
        }
    }
}