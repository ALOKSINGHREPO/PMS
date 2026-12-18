package com.pms.entity;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "credit_customer",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_credit_customer_code",
            columnNames = {
                "tenant_id",
                "branch_id",
                "customer_code"
            }
        )
    },
    indexes = {
        @Index(
            name = "idx_credit_customer_tenant_branch",
            columnList = "tenant_id,branch_id"
        ),
        @Index(
            name = "idx_credit_customer_status",
            columnList = "tenant_id,branch_id,status"
        )
    }
)
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreditCustomerEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "tenant_id", nullable = false)
    private Long tenantId;

    @Column(name = "branch_id", nullable = false)
    private Long branchId;

    @Column(name = "customer_code", nullable = false)
    private String customerCode;

    @Column(name = "customer_name", nullable = false)
    private String customerName;

    @Column(name = "mobile")
    private String mobile;

    @Column(name = "email")
    private String email;

    @Column(name = "address")
    private String address;

    @Column(
        name = "credit_limit",
        precision = 15,
        scale = 2,
        nullable = false
    )
    private BigDecimal creditLimit = BigDecimal.ZERO;

    @Column(
        name = "opening_balance",
        precision = 15,
        scale = 2,
        nullable = false
    )
    private BigDecimal openingBalance = BigDecimal.ZERO;

    @Column(
        name = "current_balance",
        precision = 15,
        scale = 2,
        nullable = false
    )
    private BigDecimal currentBalance = BigDecimal.ZERO;

    @Column(name = "credit_days")
    private Integer creditDays = 0;

    @Column(name = "status", nullable = false)
    private String status = "ACTIVE";

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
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

        if (creditLimit == null) {
            creditLimit = BigDecimal.ZERO;
        }

        if (openingBalance == null) {
            openingBalance = BigDecimal.ZERO;
        }

        if (currentBalance == null) {
            currentBalance = openingBalance;
        }

        if (creditDays == null) {
            creditDays = 0;
        }

        if (status == null) {
            status = "ACTIVE";
        }
    }

    @PreUpdate
    public void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}