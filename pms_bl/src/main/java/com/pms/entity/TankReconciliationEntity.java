package com.pms.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import javax.persistence.*;

@Entity
@Table(
    name = "tank_reconciliation",
    uniqueConstraints = {
        @UniqueConstraint(
            columnNames = {
                "tenantId",
                "branchId",
                "tankId",
                "reconciliationDate"
            }
        )
    }
)
public class TankReconciliationEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long tenantId;

    private Long branchId;

    private Long tankId;

    private LocalDate reconciliationDate;

    private BigDecimal openingStock;

    private BigDecimal purchases;

    private BigDecimal dispenserLitres;

    private BigDecimal expectedClosingStock;

    private BigDecimal actualClosingStock;

    private BigDecimal varianceLitres;

    private BigDecimal variancePercentage;

    /**
     * RECONCILED / VARIANCE
     */
    private String status;

    private String notes;

    private LocalDateTime createdAt;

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


    public Long getTankId() {
        return tankId;
    }

    public void setTankId(Long tankId) {
        this.tankId = tankId;
    }


    public LocalDate getReconciliationDate() {
        return reconciliationDate;
    }

    public void setReconciliationDate(LocalDate reconciliationDate) {
        this.reconciliationDate = reconciliationDate;
    }


    public BigDecimal getOpeningStock() {
        return openingStock;
    }

    public void setOpeningStock(BigDecimal openingStock) {
        this.openingStock = openingStock;
    }


    public BigDecimal getPurchases() {
        return purchases;
    }

    public void setPurchases(BigDecimal purchases) {
        this.purchases = purchases;
    }


    public BigDecimal getDispenserLitres() {
        return dispenserLitres;
    }

    public void setDispenserLitres(BigDecimal dispenserLitres) {
        this.dispenserLitres = dispenserLitres;
    }


    public BigDecimal getExpectedClosingStock() {
        return expectedClosingStock;
    }

    public void setExpectedClosingStock(BigDecimal expectedClosingStock) {
        this.expectedClosingStock = expectedClosingStock;
    }


    public BigDecimal getActualClosingStock() {
        return actualClosingStock;
    }

    public void setActualClosingStock(BigDecimal actualClosingStock) {
        this.actualClosingStock = actualClosingStock;
    }


    public BigDecimal getVarianceLitres() {
        return varianceLitres;
    }

    public void setVarianceLitres(BigDecimal varianceLitres) {
        this.varianceLitres = varianceLitres;
    }


    public BigDecimal getVariancePercentage() {
        return variancePercentage;
    }

    public void setVariancePercentage(BigDecimal variancePercentage) {
        this.variancePercentage = variancePercentage;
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