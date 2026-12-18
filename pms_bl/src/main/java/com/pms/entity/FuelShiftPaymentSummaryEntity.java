package com.pms.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import javax.persistence.*;

@Entity
@Table(
    name = "fuel_shift_payment_summary",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_fuel_shift_payment_shift",
            columnNames = {
                "tenant_id",
                "branch_id",
                "shift_id"
            }
        )
    },
    indexes = {
        @Index(
            name = "idx_fuel_shift_payment_shift",
            columnList = "tenant_id,branch_id,shift_id"
        )
    }
)
public class FuelShiftPaymentSummaryEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "tenant_id", nullable = false)
    private Long tenantId;

    @Column(name = "branch_id", nullable = false)
    private Long branchId;

    @Column(name = "shift_id", nullable = false)
    private Long shiftId;

    @Column(
        name = "expected_sales_amount",
        nullable = false,
        precision = 15,
        scale = 2
    )
    private BigDecimal expectedSalesAmount = BigDecimal.ZERO;

    @Column(
        name = "cash_collected",
        nullable = false,
        precision = 15,
        scale = 2
    )
    private BigDecimal cashCollected = BigDecimal.ZERO;

    @Column(
        name = "upi_collected",
        nullable = false,
        precision = 15,
        scale = 2
    )
    private BigDecimal upiCollected = BigDecimal.ZERO;

    @Column(
        name = "card_collected",
        nullable = false,
        precision = 15,
        scale = 2
    )
    private BigDecimal cardCollected = BigDecimal.ZERO;

    @Column(
        name = "credit_collected",
        nullable = false,
        precision = 15,
        scale = 2
    )
    private BigDecimal creditCollected = BigDecimal.ZERO;

    @Column(
        name = "total_collected",
        nullable = false,
        precision = 15,
        scale = 2
    )
    private BigDecimal totalCollected = BigDecimal.ZERO;

    @Column(
        name = "difference_amount",
        nullable = false,
        precision = 15,
        scale = 2
    )
    private BigDecimal differenceAmount = BigDecimal.ZERO;

    @Column(name = "notes", length = 500)
    private String notes;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();

        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getTenantId() {
        return tenantId;
    }

    public void setTenantId(Long tenantId) {
        this.tenantId = tenantId;
    }

    public Long getBranchId() {
        return branchId;
    }

    public void setBranchId(Long branchId) {
        this.branchId = branchId;
    }

    public Long getShiftId() {
        return shiftId;
    }

    public void setShiftId(Long shiftId) {
        this.shiftId = shiftId;
    }

    public BigDecimal getExpectedSalesAmount() {
        return expectedSalesAmount;
    }

    public void setExpectedSalesAmount(BigDecimal expectedSalesAmount) {
        this.expectedSalesAmount = expectedSalesAmount;
    }

    public BigDecimal getCashCollected() {
        return cashCollected;
    }

    public void setCashCollected(BigDecimal cashCollected) {
        this.cashCollected = cashCollected;
    }

    public BigDecimal getUpiCollected() {
        return upiCollected;
    }

    public void setUpiCollected(BigDecimal upiCollected) {
        this.upiCollected = upiCollected;
    }

    public BigDecimal getCardCollected() {
        return cardCollected;
    }

    public void setCardCollected(BigDecimal cardCollected) {
        this.cardCollected = cardCollected;
    }

    public BigDecimal getCreditCollected() {
        return creditCollected;
    }

    public void setCreditCollected(BigDecimal creditCollected) {
        this.creditCollected = creditCollected;
    }

    public BigDecimal getTotalCollected() {
        return totalCollected;
    }

    public void setTotalCollected(BigDecimal totalCollected) {
        this.totalCollected = totalCollected;
    }

    public BigDecimal getDifferenceAmount() {
        return differenceAmount;
    }

    public void setDifferenceAmount(BigDecimal differenceAmount) {
        this.differenceAmount = differenceAmount;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }
}