package com.pms.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class FuelShiftPaymentSummaryDTO {

    private Long id;

    private Long tenantId;
    private Long branchId;
    private Long shiftId;

    private BigDecimal expectedSalesAmount;

    private BigDecimal cashCollected;
    private BigDecimal upiCollected;
    private BigDecimal cardCollected;
    private BigDecimal creditCollected;

    private BigDecimal totalCollected;
    private BigDecimal differenceAmount;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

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