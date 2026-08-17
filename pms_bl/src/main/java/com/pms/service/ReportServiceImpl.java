package com.pms.service;

import com.pms.dto.DailySalesReportDTO;
import com.pms.dto.DashboardKPIDTO;
import com.pms.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class ReportServiceImpl implements ReportService {

    @Autowired
    private FuelSaleRepository fuelSaleRepository;
    
    @Autowired
    private ProductSaleRepository productSaleRepository;
    
    @Autowired
    private ExpenseRepository expenseRepository;
    
    @Autowired
    private CashRegisterRepository cashRegisterRepository;
    
    @Autowired
    private CreditCustomerRepository creditCustomerRepository;
    
    @Autowired
    private FuelTankRepository fuelTankRepository;
    
    @Autowired
    private StaffDetailsRepository staffDetailsRepository;

    @Override
    public DailySalesReportDTO getDailySalesReport(Long branchId, LocalDate date) {
        DailySalesReportDTO report = new DailySalesReportDTO();
        report.setSaleDate(date);
        report.setBranchId(branchId);
        
        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime endOfDay = date.plusDays(1).atStartOfDay();
        
        // Calculate fuel sales
        BigDecimal fuelAmount = BigDecimal.ZERO;
        BigDecimal fuelQuantity = BigDecimal.ZERO;
        
        // Calculate product sales
        BigDecimal productAmount = BigDecimal.ZERO;
        Integer productQuantity = 0;
        
        // Get cash register data for payment breakdown
        BigDecimal cashSales = BigDecimal.ZERO;
        BigDecimal cardSales = BigDecimal.ZERO;
        BigDecimal upiSales = BigDecimal.ZERO;
        BigDecimal creditSales = BigDecimal.ZERO;
        
        // Get expenses
        BigDecimal expenses = BigDecimal.ZERO;
        
        report.setTotalFuelQuantity(fuelQuantity);
        report.setTotalFuelAmount(fuelAmount);
        report.setTotalProductQuantity(productQuantity);
        report.setTotalProductAmount(productAmount);
        report.setCashSales(cashSales);
        report.setCardSales(cardSales);
        report.setUpiSales(upiSales);
        report.setCreditSales(creditSales);
        
        BigDecimal totalSales = fuelAmount.add(productAmount);
        report.setTotalSales(totalSales);
        report.setTotalExpenses(expenses);
        report.setNetAmount(totalSales.subtract(expenses));
        
        return report;
    }

    @Override
    public List<DailySalesReportDTO> getSalesReportByDateRange(Long branchId, LocalDate startDate, LocalDate endDate) {
        // Implementation for date range reports
        return null;
    }

    @Override
    public DashboardKPIDTO getDashboardKPIs(Long branchId, LocalDate date, String role) {
        DashboardKPIDTO kpi = new DashboardKPIDTO();
        kpi.setReportDate(date);
        kpi.setBranchId(branchId);
        
        // Role-based data access control
        boolean isAdmin = "ADMIN".equalsIgnoreCase(role);
        boolean isManager = "MANAGER".equalsIgnoreCase(role);
        boolean isAttendant = "ATTENDANT".equalsIgnoreCase(role);
        
        LocalDateTime startOfDay = date.atStartOfDay();
        LocalDateTime endOfDay = date.plusDays(1).atStartOfDay();
        
        // Calculate fuel sales for today
        BigDecimal fuelSales = BigDecimal.ZERO;
        BigDecimal fuelQuantity = BigDecimal.ZERO;
        List<com.pms.entity.FuelSaleEntity> fuelSalesList = fuelSaleRepository.findByBranchIdAndSaleDateBetween(branchId, startOfDay, endOfDay);
        for (com.pms.entity.FuelSaleEntity sale : fuelSalesList) {
            if (sale.getTotalAmount() != null) {
                fuelSales = fuelSales.add(sale.getTotalAmount());
            }
            if (sale.getQuantity() != null) {
                fuelQuantity = fuelQuantity.add(sale.getQuantity());
            }
        }
        kpi.setTodayFuelSales(fuelSales);
        kpi.setTotalFuelDispensed(fuelQuantity);
        
        // Calculate product sales for today
        BigDecimal productSales = BigDecimal.ZERO;
        List<com.pms.entity.ProductSaleEntity> productSalesList = productSaleRepository.findByTenantIdAndBranchIdAndSaleTimeBetween(1L, branchId, startOfDay, endOfDay);
        for (com.pms.entity.ProductSaleEntity sale : productSalesList) {
            if (sale.getTotalAmount() != null) {
                productSales = productSales.add(sale.getTotalAmount());
            }
        }
        kpi.setTodayProductSales(productSales);
        
        // Calculate total sales
        BigDecimal totalSales = fuelSales.add(productSales);
        kpi.setTodayTotalSales(totalSales);
        
        // Calculate cash sales from fuel sales
        BigDecimal cashSales = BigDecimal.ZERO;
        for (com.pms.entity.FuelSaleEntity sale : fuelSalesList) {
            if ("CASH".equalsIgnoreCase(sale.getPaymentMethod()) && sale.getTotalAmount() != null) {
                cashSales = cashSales.add(sale.getTotalAmount());
            }
        }
        for (com.pms.entity.ProductSaleEntity sale : productSalesList) {
            if ("CASH".equalsIgnoreCase(sale.getPaymentMode()) && sale.getTotalAmount() != null) {
                cashSales = cashSales.add(sale.getTotalAmount());
            }
        }
        kpi.setTodayCashSales(cashSales);
        
        // Get fuel tank status
        List<com.pms.entity.FuelTankEntity> tanks = fuelTankRepository.findByBranchIdAndTenantId(branchId, 1L);
        int activeTanks = 0;
        int lowStockTanks = 0;
        for (com.pms.entity.FuelTankEntity tank : tanks) {
            if (tank.getIsActive() != null && tank.getIsActive()) {
                activeTanks++;
                // Consider low stock if current level is less than 20% of capacity
                if (tank.getCapacity() != null && tank.getCurrentLevel() != null) {
                    double capacity = tank.getCapacity();
                    double currentLevel = tank.getCurrentLevel().doubleValue();
                    if (currentLevel < (capacity * 0.2)) {
                        lowStockTanks++;
                    }
                }
            }
        }
        kpi.setActiveTanks(activeTanks);
        kpi.setLowStockTanks(lowStockTanks);
        
        // Get credit customer stats (ADMIN and MANAGER only)
        if (isAdmin || isManager) {
            List<com.pms.entity.CreditCustomerEntity> creditCustomers = creditCustomerRepository.findByBranchId(branchId);
            int totalCreditCustomers = 0;
            BigDecimal totalOutstanding = BigDecimal.ZERO;
            for (com.pms.entity.CreditCustomerEntity customer : creditCustomers) {
                if (com.pms.entity.CreditCustomerEntity.CustomerStatus.ACTIVE.equals(customer.getStatus())) {
                    totalCreditCustomers++;
                    if (customer.getOutstandingBalance() != null) {
                        totalOutstanding = totalOutstanding.add(customer.getOutstandingBalance());
                    }
                }
            }
            kpi.setTotalCreditCustomers(totalCreditCustomers);
            kpi.setTotalOutstanding(totalOutstanding);
            kpi.setPendingPayments(totalCreditCustomers);
        } else {
            kpi.setTotalCreditCustomers(0);
            kpi.setTotalOutstanding(BigDecimal.ZERO);
            kpi.setPendingPayments(0);
        }
        
        // Get staff stats
        List<com.pms.entity.StaffDetailsEntity> activeStaffList = staffDetailsRepository.findByBranchIdAndIsActiveTrue(branchId);
        kpi.setActiveStaff(activeStaffList.size());
        kpi.setOnDutyStaff(activeStaffList.size()); // Assuming all active staff are on duty
        
        // Get expense stats for today (ADMIN and MANAGER only)
        BigDecimal todayExpenses = BigDecimal.ZERO;
        List<com.pms.entity.ExpenseEntity> todayExpensesList = expenseRepository.findByBranchIdAndExpenseDateBetween(branchId, date, date);
        int pendingExpenseApprovals = 0;
        for (com.pms.entity.ExpenseEntity expense : todayExpensesList) {
            if (expense.getAmount() != null) {
                todayExpenses = todayExpenses.add(expense.getAmount());
            }
            if (isAdmin || isManager) {
                if (com.pms.entity.ExpenseEntity.ExpenseStatus.PENDING.equals(expense.getStatus())) {
                    pendingExpenseApprovals++;
                }
            }
        }
        kpi.setTodayExpenses(todayExpenses);
        kpi.setPendingExpenseApprovals(isAdmin || isManager ? pendingExpenseApprovals : 0);
        
        // Get cash register status (ADMIN and MANAGER only)
        BigDecimal cashInHand = BigDecimal.ZERO;
        String registerStatus = "CLOSED";
        if (isAdmin || isManager) {
            List<com.pms.entity.CashRegisterEntity> cashRegisters = cashRegisterRepository.findByBranchId(branchId);
            for (com.pms.entity.CashRegisterEntity register : cashRegisters) {
                if (date.equals(register.getRegisterDate())) {
                    if (register.getCashSales() != null) {
                        cashInHand = cashInHand.add(register.getCashSales());
                    }
                    if (register.getOpeningBalance() != null) {
                        cashInHand = cashInHand.add(register.getOpeningBalance());
                    }
                    if (com.pms.entity.CashRegisterEntity.RegisterStatus.OPEN.equals(register.getStatus())) {
                        registerStatus = "OPEN";
                    }
                }
            }
        }
        kpi.setCashInHand(cashInHand);
        kpi.setRegisterStatus(registerStatus);
        
        // Calculate sales breakdown for pie chart
        java.util.Map<String, BigDecimal> salesBreakdown = new java.util.HashMap<>();
        salesBreakdown.put("Fuel Sales", fuelSales);
        salesBreakdown.put("Product Sales", productSales);
        kpi.setSalesBreakdown(salesBreakdown);
        
        // Calculate payment method distribution for bar chart
        java.util.Map<String, BigDecimal> paymentMethodDistribution = new java.util.HashMap<>();
        BigDecimal cashPayment = BigDecimal.ZERO;
        BigDecimal cardPayment = BigDecimal.ZERO;
        BigDecimal upiPayment = BigDecimal.ZERO;
        BigDecimal creditPayment = BigDecimal.ZERO;
        
        for (com.pms.entity.FuelSaleEntity sale : fuelSalesList) {
            if (sale.getTotalAmount() != null) {
                String method = sale.getPaymentMethod();
                if (method != null) {
                    switch (method.toUpperCase()) {
                        case "CASH":
                            cashPayment = cashPayment.add(sale.getTotalAmount());
                            break;
                        case "CARD":
                            cardPayment = cardPayment.add(sale.getTotalAmount());
                            break;
                        case "UPI":
                            upiPayment = upiPayment.add(sale.getTotalAmount());
                            break;
                        case "CREDIT":
                            creditPayment = creditPayment.add(sale.getTotalAmount());
                            break;
                    }
                }
            }
        }
        for (com.pms.entity.ProductSaleEntity sale : productSalesList) {
            if (sale.getTotalAmount() != null) {
                String mode = sale.getPaymentMode();
                if (mode != null) {
                    switch (mode.toUpperCase()) {
                        case "CASH":
                            cashPayment = cashPayment.add(sale.getTotalAmount());
                            break;
                        case "CARD":
                            cardPayment = cardPayment.add(sale.getTotalAmount());
                            break;
                        case "UPI":
                            upiPayment = upiPayment.add(sale.getTotalAmount());
                            break;
                        case "CREDIT":
                            creditPayment = creditPayment.add(sale.getTotalAmount());
                            break;
                    }
                }
            }
        }
        paymentMethodDistribution.put("Cash", cashPayment);
        paymentMethodDistribution.put("Card", cardPayment);
        paymentMethodDistribution.put("UPI", upiPayment);
        paymentMethodDistribution.put("Credit", creditPayment);
        kpi.setPaymentMethodDistribution(paymentMethodDistribution);
        
        // Calculate expense categories for pie chart
        java.util.Map<String, BigDecimal> expenseCategories = new java.util.HashMap<>();
        for (com.pms.entity.ExpenseEntity expense : todayExpensesList) {
            if (expense.getAmount() != null && expense.getExpenseCategory() != null) {
                String category = expense.getExpenseCategory().name();
                expenseCategories.put(category, expenseCategories.getOrDefault(category, BigDecimal.ZERO).add(expense.getAmount()));
            }
        }
        kpi.setExpenseCategories(expenseCategories);
        
        return kpi;
    }

    @Override
    public List<Object[]> getFuelConsumptionTrend(Long branchId, int days) {
        // Implementation for fuel consumption trend
        return null;
    }

    @Override
    public List<Object[]> getStaffPerformance(Long branchId, LocalDate startDate, LocalDate endDate) {
        // Implementation for staff performance
        return null;
    }
}
