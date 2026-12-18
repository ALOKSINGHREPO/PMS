package com.pms.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class FuelShiftDTO {

    private Long id;

    private Long tenantId;
    private Long branchId;

    private Long staffId;
    private Long dispenserId;
    private Long nozzleId;

    private Long tankId;
    private Long fuelTypeId;

    private String shiftNumber;

    private BigDecimal openingMeter;
    private BigDecimal closingMeter;
    private BigDecimal litresSold;

    private String status;

    private LocalDateTime startedAt;
    private LocalDateTime closedAt;

    private String notes;

    // Optional display fields

    private String staffName;
    private String dispenserName;
    private String nozzleNumber;
    private String nozzleName;
    private String tankName;
    private String fuelTypeName;

    private BigDecimal expectedSalesAmount;

    private BigDecimal cashCollected;
    private BigDecimal upiCollected;
    private BigDecimal cardCollected;
    private BigDecimal creditCollected;

    private BigDecimal totalCollected;
    private BigDecimal differenceAmount;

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

    public Long getStaffId() {
        return staffId;
    }

    public void setStaffId(Long staffId) {
        this.staffId = staffId;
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

    public Long getTankId() {
        return tankId;
    }

    public void setTankId(Long tankId) {
        this.tankId = tankId;
    }

    public Long getFuelTypeId() {
        return fuelTypeId;
    }

    public void setFuelTypeId(Long fuelTypeId) {
        this.fuelTypeId = fuelTypeId;
    }

    public String getShiftNumber() {
        return shiftNumber;
    }

    public void setShiftNumber(String shiftNumber) {
        this.shiftNumber = shiftNumber;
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

    public BigDecimal getLitresSold() {
        return litresSold;
    }

    public void setLitresSold(BigDecimal litresSold) {
        this.litresSold = litresSold;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(LocalDateTime startedAt) {
        this.startedAt = startedAt;
    }

    public LocalDateTime getClosedAt() {
        return closedAt;
    }

    public void setClosedAt(LocalDateTime closedAt) {
        this.closedAt = closedAt;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public String getStaffName() {
        return staffName;
    }

    public void setStaffName(String staffName) {
        this.staffName = staffName;
    }

    public String getDispenserName() {
        return dispenserName;
    }

    public void setDispenserName(String dispenserName) {
        this.dispenserName = dispenserName;
    }

    public String getNozzleNumber() {
        return nozzleNumber;
    }

    public void setNozzleNumber(String nozzleNumber) {
        this.nozzleNumber = nozzleNumber;
    }

    public String getNozzleName() {
        return nozzleName;
    }

    public void setNozzleName(String nozzleName) {
        this.nozzleName = nozzleName;
    }

    public String getTankName() {
        return tankName;
    }

    public void setTankName(String tankName) {
        this.tankName = tankName;
    }

    public String getFuelTypeName() {
        return fuelTypeName;
    }

    public void setFuelTypeName(String fuelTypeName) {
        this.fuelTypeName = fuelTypeName;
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
}