package com.pms.entity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import javax.persistence.*;

@Entity
@Table(name = "cash_register")
public class CashRegisterEntity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "tenant_id", nullable = false)
    private Long tenantId;
    
    @Column(name = "branch_id", nullable = false)
    private Long branchId;
    
    @Column(name = "staff_id", nullable = false)
    private Long staffId;
    
    @Column(name = "register_date", nullable = false)
    private LocalDate registerDate;
    
    @Column(name = "opening_balance", precision = 12, scale = 2)
    private BigDecimal openingBalance = BigDecimal.ZERO;
    
    @Column(name = "cash_sales", precision = 12, scale = 2)
    private BigDecimal cashSales = BigDecimal.ZERO;
    
    @Column(name = "card_sales", precision = 12, scale = 2)
    private BigDecimal cardSales = BigDecimal.ZERO;
    
    @Column(name = "upi_sales", precision = 12, scale = 2)
    private BigDecimal upiSales = BigDecimal.ZERO;
    
    @Column(name = "credit_sales", precision = 12, scale = 2)
    private BigDecimal creditSales = BigDecimal.ZERO;
    
    @Column(name = "expenses", precision = 12, scale = 2)
    private BigDecimal expenses = BigDecimal.ZERO;
    
    @Column(name = "variance", precision = 12, scale = 2)
    private BigDecimal variance = BigDecimal.ZERO;
    
    @Column(name = "remarks")
    private String remarks;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private RegisterStatus status = RegisterStatus.OPEN;
    
    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
    
    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();
    
    public enum RegisterStatus {
        OPEN, CLOSED, RECONCILED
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

    public Long getStaffId() {
        return staffId;
    }

    public void setStaffId(Long staffId) {
        this.staffId = staffId;
    }

    public LocalDate getRegisterDate() {
        return registerDate;
    }

    public void setRegisterDate(LocalDate registerDate) {
        this.registerDate = registerDate;
    }

    public BigDecimal getOpeningBalance() {
        return openingBalance;
    }

    public void setOpeningBalance(BigDecimal openingBalance) {
        this.openingBalance = openingBalance;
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

    public BigDecimal getExpenses() {
        return expenses;
    }

    public void setExpenses(BigDecimal expenses) {
        this.expenses = expenses;
    }

    public BigDecimal getVariance() {
        return variance;
    }

    public void setVariance(BigDecimal variance) {
        this.variance = variance;
    }

    public String getRemarks() {
        return remarks;
    }

    public void setRemarks(String remarks) {
        this.remarks = remarks;
    }

    public RegisterStatus getStatus() {
        return status;
    }

    public void setStatus(RegisterStatus status) {
        this.status = status;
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
