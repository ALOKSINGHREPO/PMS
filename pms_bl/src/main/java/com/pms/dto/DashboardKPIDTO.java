package com.pms.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public class DashboardKPIDTO {
    
    private LocalDate reportDate;
    private Long branchId;
    
    // Today's Sales
    private BigDecimal todayTotalSales;
    private BigDecimal todayFuelSales;
    private BigDecimal todayProductSales;
    private BigDecimal todayCashSales;
    
    // Fuel Stats
    private BigDecimal totalFuelDispensed;
    private Integer activeTanks;
    private Integer lowStockTanks;
    
    // Customer Stats
    private Integer totalCreditCustomers;
    private BigDecimal totalOutstanding;
    private Integer pendingPayments;
    
    // Staff Stats
    private Integer activeStaff;
    private Integer onDutyStaff;
    
    // Expense Stats
    private BigDecimal todayExpenses;
    private Integer pendingExpenseApprovals;
    
    // Cash Register
    private BigDecimal cashInHand;
    private String registerStatus;
    
    // Chart Data
    private java.util.Map<String, BigDecimal> salesBreakdown;
    private java.util.Map<String, BigDecimal> paymentMethodDistribution;
    private java.util.Map<String, BigDecimal> expenseCategories;

    public LocalDate getReportDate() {
        return reportDate;
    }

    public void setReportDate(LocalDate reportDate) {
        this.reportDate = reportDate;
    }

    public Long getBranchId() {
        return branchId;
    }

    public void setBranchId(Long branchId) {
        this.branchId = branchId;
    }

    public BigDecimal getTodayTotalSales() {
        return todayTotalSales;
    }

    public void setTodayTotalSales(BigDecimal todayTotalSales) {
        this.todayTotalSales = todayTotalSales;
    }

    public BigDecimal getTodayFuelSales() {
        return todayFuelSales;
    }

    public void setTodayFuelSales(BigDecimal todayFuelSales) {
        this.todayFuelSales = todayFuelSales;
    }

    public BigDecimal getTodayProductSales() {
        return todayProductSales;
    }

    public void setTodayProductSales(BigDecimal todayProductSales) {
        this.todayProductSales = todayProductSales;
    }

    public BigDecimal getTodayCashSales() {
        return todayCashSales;
    }

    public void setTodayCashSales(BigDecimal todayCashSales) {
        this.todayCashSales = todayCashSales;
    }

    public BigDecimal getTotalFuelDispensed() {
        return totalFuelDispensed;
    }

    public void setTotalFuelDispensed(BigDecimal totalFuelDispensed) {
        this.totalFuelDispensed = totalFuelDispensed;
    }

    public Integer getActiveTanks() {
        return activeTanks;
    }

    public void setActiveTanks(Integer activeTanks) {
        this.activeTanks = activeTanks;
    }

    public Integer getLowStockTanks() {
        return lowStockTanks;
    }

    public void setLowStockTanks(Integer lowStockTanks) {
        this.lowStockTanks = lowStockTanks;
    }

    public Integer getTotalCreditCustomers() {
        return totalCreditCustomers;
    }

    public void setTotalCreditCustomers(Integer totalCreditCustomers) {
        this.totalCreditCustomers = totalCreditCustomers;
    }

    public BigDecimal getTotalOutstanding() {
        return totalOutstanding;
    }

    public void setTotalOutstanding(BigDecimal totalOutstanding) {
        this.totalOutstanding = totalOutstanding;
    }

    public Integer getPendingPayments() {
        return pendingPayments;
    }

    public void setPendingPayments(Integer pendingPayments) {
        this.pendingPayments = pendingPayments;
    }

    public Integer getActiveStaff() {
        return activeStaff;
    }

    public void setActiveStaff(Integer activeStaff) {
        this.activeStaff = activeStaff;
    }

    public Integer getOnDutyStaff() {
        return onDutyStaff;
    }

    public void setOnDutyStaff(Integer onDutyStaff) {
        this.onDutyStaff = onDutyStaff;
    }

    public BigDecimal getTodayExpenses() {
        return todayExpenses;
    }

    public void setTodayExpenses(BigDecimal todayExpenses) {
        this.todayExpenses = todayExpenses;
    }

    public Integer getPendingExpenseApprovals() {
        return pendingExpenseApprovals;
    }

    public void setPendingExpenseApprovals(Integer pendingExpenseApprovals) {
        this.pendingExpenseApprovals = pendingExpenseApprovals;
    }

    public BigDecimal getCashInHand() {
        return cashInHand;
    }

    public void setCashInHand(BigDecimal cashInHand) {
        this.cashInHand = cashInHand;
    }

    public String getRegisterStatus() {
        return registerStatus;
    }

    public void setRegisterStatus(String registerStatus) {
        this.registerStatus = registerStatus;
    }

    public java.util.Map<String, BigDecimal> getSalesBreakdown() {
        return salesBreakdown;
    }

    public void setSalesBreakdown(java.util.Map<String, BigDecimal> salesBreakdown) {
        this.salesBreakdown = salesBreakdown;
    }

    public java.util.Map<String, BigDecimal> getPaymentMethodDistribution() {
        return paymentMethodDistribution;
    }

    public void setPaymentMethodDistribution(java.util.Map<String, BigDecimal> paymentMethodDistribution) {
        this.paymentMethodDistribution = paymentMethodDistribution;
    }

    public java.util.Map<String, BigDecimal> getExpenseCategories() {
        return expenseCategories;
    }

    public void setExpenseCategories(java.util.Map<String, BigDecimal> expenseCategories) {
        this.expenseCategories = expenseCategories;
    }
}
