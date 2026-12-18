package com.pms.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import javax.persistence.*;

@Entity
@Table(
    name = "dispenser_reconciliation",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_dispenser_reconciliation",
            columnNames = {
                "tenant_id",
                "branch_id",
                "reconciliation_date",
                "dispenser_id",
                "nozzle_id"
            }
        )
    }
)
public class DispenserReconciliationEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;


    // =========================================================
    // TENANT / BRANCH
    // =========================================================

    @Column(name = "tenant_id", nullable = false)
    private Long tenantId;

    @Column(name = "branch_id", nullable = false)
    private Long branchId;


    // =========================================================
    // DISPENSER / NOZZLE
    // =========================================================

    @Column(name = "dispenser_id", nullable = false)
    private Long dispenserId;

    @Column(name = "nozzle_id", nullable = false)
    private Long nozzleId;

    @Column(name = "fuel_type_id")
    private Long fuelTypeId;


    // =========================================================
    // RECONCILIATION DATE
    // =========================================================

    @Column(name = "reconciliation_date", nullable = false)
    private LocalDate reconciliationDate;


    // =========================================================
    // METER READINGS
    // =========================================================

    @Column(
        name = "opening_meter",
        precision = 19,
        scale = 3,
        nullable = false
    )
    private BigDecimal openingMeter;

    @Column(
        name = "closing_meter",
        precision = 19,
        scale = 3,
        nullable = false
    )
    private BigDecimal closingMeter;

    @Column(
        name = "dispenser_litres",
        precision = 19,
        scale = 3
    )
    private BigDecimal dispenserLitres;


    // =========================================================
    // SALES
    // =========================================================

    @Column(
        name = "expected_sales_amount",
        precision = 19,
        scale = 2
    )
    private BigDecimal expectedSalesAmount;


    // =========================================================
    // COLLECTIONS
    // =========================================================

    @Column(
        name = "cash_collected",
        precision = 19,
        scale = 2
    )
    private BigDecimal cashCollected;

    @Column(
        name = "upi_collected",
        precision = 19,
        scale = 2
    )
    private BigDecimal upiCollected;

    @Column(
        name = "card_collected",
        precision = 19,
        scale = 2
    )
    private BigDecimal cardCollected;

    @Column(
        name = "credit_collected",
        precision = 19,
        scale = 2
    )
    private BigDecimal creditCollected;


    // =========================================================
    // TOTAL / DIFFERENCE
    // =========================================================

    @Column(
        name = "total_collected",
        precision = 19,
        scale = 2
    )
    private BigDecimal totalCollected;

    @Column(
        name = "difference_amount",
        precision = 19,
        scale = 2
    )
    private BigDecimal differenceAmount;


    // =========================================================
    // STATUS
    // =========================================================

    /**
     * RECONCILED
     * VARIANCE
     */
    @Column(name = "status")
    private String status;


    // =========================================================
    // NOTES
    // =========================================================

    @Column(name = "notes", columnDefinition = "TEXT")
    private String notes;


    // =========================================================
    // AUDIT
    // =========================================================

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;


    // =========================================================
    // PRE PERSIST
    // =========================================================

    @PrePersist
    protected void onCreate() {

        LocalDateTime now = LocalDateTime.now();

        createdAt = now;
        updatedAt = now;

        calculateValues();
    }


    // =========================================================
    // PRE UPDATE
    // =========================================================

    @PreUpdate
    protected void onUpdate() {

        updatedAt = LocalDateTime.now();

        calculateValues();
    }


    // =========================================================
    // CALCULATIONS
    // =========================================================

    private void calculateValues() {

        if (openingMeter != null && closingMeter != null) {

            dispenserLitres =
                    closingMeter.subtract(openingMeter);
        }

        BigDecimal total = BigDecimal.ZERO;

        if (cashCollected != null) {
            total = total.add(cashCollected);
        }

        if (upiCollected != null) {
            total = total.add(upiCollected);
        }

        if (cardCollected != null) {
            total = total.add(cardCollected);
        }

        if (creditCollected != null) {
            total = total.add(creditCollected);
        }

        totalCollected = total;


        if (expectedSalesAmount != null) {

            differenceAmount =
                    totalCollected.subtract(expectedSalesAmount);

            if (differenceAmount.compareTo(BigDecimal.ZERO) == 0) {
                status = "RECONCILED";
            } else {
                status = "VARIANCE";
            }
        }
    }


    // =========================================================
    // GETTERS / SETTERS
    // =========================================================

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

    public Long getDispenserId() {
        return dispenserId;
    }

    public void setDispenserId(Long dispenserId) {
        this.dispenserId = dispenserId;
    }

    public Long getNozzleId() {
        return nozzleId;
    }

    public void setNozzleId(Long nozzleId) {
        this.nozzleId = nozzleId;
    }

    public Long getFuelTypeId() {
        return fuelTypeId;
    }

    public void setFuelTypeId(Long fuelTypeId) {
        this.fuelTypeId = fuelTypeId;
    }

    public LocalDate getReconciliationDate() {
        return reconciliationDate;
    }

    public void setReconciliationDate(LocalDate reconciliationDate) {
        this.reconciliationDate = reconciliationDate;
    }

    public BigDecimal getOpeningMeter() {
        return openingMeter;
    }

    public void setOpeningMeter(BigDecimal openingMeter) {
        this.openingMeter = openingMeter;
    }

    public BigDecimal getClosingMeter() {
        return closingMeter;
    }

    public void setClosingMeter(BigDecimal closingMeter) {
        this.closingMeter = closingMeter;
    }

    public BigDecimal getDispenserLitres() {
        return dispenserLitres;
    }

    public void setDispenserLitres(BigDecimal dispenserLitres) {
        this.dispenserLitres = dispenserLitres;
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

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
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