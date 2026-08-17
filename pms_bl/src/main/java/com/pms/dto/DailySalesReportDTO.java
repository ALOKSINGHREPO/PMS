package com.pms.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public class DailySalesReportDTO {
    
    private LocalDate saleDate;
    private Long branchId;
    private String branchName;
    
    // Fuel Sales
    private BigDecimal totalFuelQuantity;
    private BigDecimal totalFuelAmount;
    
    // Product Sales
    private Integer totalProductQuantity;
    private BigDecimal totalProductAmount;
    
    // Payment Mode Breakdown
    private BigDecimal cashSales;
    private BigDecimal cardSales;
    private BigDecimal upiSales;
    private BigDecimal creditSales;
    
    // Totals
    private BigDecimal totalSales;
    private BigDecimal totalExpenses;
    private BigDecimal netAmount;

    public LocalDate getSaleDate() {
        return saleDate;
    }

    public void setSaleDate(LocalDate saleDate) {
        this.saleDate = saleDate;
    }

    public Long getBranchId() {
        return branchId;
    }

    public void setBranchId(Long branchId) {
        this.branchId = branchId;
    }

    public String getBranchName() {
        return branchName;
    }

    public void setBranchName(String branchName) {
        this.branchName = branchName;
    }

    public BigDecimal getTotalFuelQuantity() {
        return totalFuelQuantity;
    }

    public void setTotalFuelQuantity(BigDecimal totalFuelQuantity) {
        this.totalFuelQuantity = totalFuelQuantity;
    }

    public BigDecimal getTotalFuelAmount() {
        return totalFuelAmount;
    }

    public void setTotalFuelAmount(BigDecimal totalFuelAmount) {
        this.totalFuelAmount = totalFuelAmount;
    }

    public Integer getTotalProductQuantity() {
        return totalProductQuantity;
    }

    public void setTotalProductQuantity(Integer totalProductQuantity) {
        this.totalProductQuantity = totalProductQuantity;
    }

    public BigDecimal getTotalProductAmount() {
        return totalProductAmount;
    }

    public void setTotalProductAmount(BigDecimal totalProductAmount) {
        this.totalProductAmount = totalProductAmount;
    }

    public BigDecimal getCashSales() {
        return cashSales;
    }

    public void setCashSales(BigDecimal cashSales) {
        this.cashSales = cashSales;
    }

    public BigDecimal getCardSales() {
        return cardSales;
    }

    public void setCardSales(BigDecimal cardSales) {
        this.cardSales = cardSales;
    }

    public BigDecimal getUpiSales() {
        return upiSales;
    }

    public void setUpiSales(BigDecimal upiSales) {
        this.upiSales = upiSales;
    }

    public BigDecimal getCreditSales() {
        return creditSales;
    }

    public void setCreditSales(BigDecimal creditSales) {
        this.creditSales = creditSales;
    }

    public BigDecimal getTotalSales() {
        return totalSales;
    }

    public void setTotalSales(BigDecimal totalSales) {
        this.totalSales = totalSales;
    }

    public BigDecimal getTotalExpenses() {
        return totalExpenses;
    }

    public void setTotalExpenses(BigDecimal totalExpenses) {
        this.totalExpenses = totalExpenses;
    }

    public BigDecimal getNetAmount() {
        return netAmount;
    }

    public void setNetAmount(BigDecimal netAmount) {
        this.netAmount = netAmount;
    }
}
