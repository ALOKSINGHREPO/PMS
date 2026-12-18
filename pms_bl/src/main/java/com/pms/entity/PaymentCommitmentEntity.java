package com.pms.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "payment_commitment")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PaymentCommitmentEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long tenantId;

    private Long branchId;

    private Long customerId;

    @Column(
        name = "promised_amount",
        precision = 15,
        scale = 2
    )
    private BigDecimal promisedAmount;

    @Column(name = "commitment_date")
    private LocalDate commitmentDate;

    @Column(name = "due_date")
    private LocalDate dueDate;

    private String status;

    @Column(
        name = "paid_amount",
        precision = 15,
        scale = 2
    )
    private BigDecimal paidAmount = BigDecimal.ZERO;

    private String remarks;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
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

        if (paidAmount == null) {
            paidAmount = BigDecimal.ZERO;
        }

        if (status == null) {
            status = "PENDING";
        }

        if (commitmentDate == null) {
            commitmentDate = LocalDate.now();
        }
    }

    @PreUpdate
    public void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}