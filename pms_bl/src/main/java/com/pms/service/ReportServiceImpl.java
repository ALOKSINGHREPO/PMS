package com.pms.service;

import com.pms.dto.DailySalesReportDTO;
import com.pms.dto.DashboardKPIDTO;
import com.pms.entity.CreditCustomerEntity;
import com.pms.entity.ExpenseEntity;
import com.pms.entity.FuelSaleEntity;
import com.pms.entity.FuelTankEntity;
import com.pms.entity.ProductSaleEntity;
import com.pms.repository.CashRegisterRepository;
import com.pms.repository.CreditCustomerRepository;
import com.pms.repository.ExpenseRepository;
import com.pms.repository.FuelSaleRepository;
import com.pms.repository.FuelTankRepository;
import com.pms.repository.ProductSaleRepository;
import com.pms.repository.StaffDetailsRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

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


    // =========================================================
    // DAILY SALES REPORT
    // =========================================================

    @Override
    public DailySalesReportDTO getDailySalesReport(
            Long tenantId,
            Long branchId,
            LocalDate date) {

        DailySalesReportDTO report =
                new DailySalesReportDTO();

        report.setSaleDate(date);
        report.setBranchId(branchId);

        LocalDateTime startOfDay =
                date.atStartOfDay();

        LocalDateTime endOfDay =
                date.plusDays(1).atStartOfDay();


        // =====================================================
        // FUEL SALES
        // =====================================================

        BigDecimal fuelAmount =
                BigDecimal.ZERO;

        BigDecimal fuelQuantity =
                BigDecimal.ZERO;

        List<FuelSaleEntity> fuelSalesList =
                fuelSaleRepository
                        .findByBranchIdAndSaleDateBetween(
                                branchId,
                                startOfDay,
                                endOfDay
                        );

        for (FuelSaleEntity sale :
                fuelSalesList) {

            if (sale.getTotalAmount() != null) {

                fuelAmount =
                        fuelAmount.add(
                                sale.getTotalAmount()
                        );
            }

            if (sale.getQuantity() != null) {

                fuelQuantity =
                        fuelQuantity.add(
                                sale.getQuantity()
                        );
            }
        }


        // =====================================================
        // PRODUCT SALES
        // =====================================================

        BigDecimal productAmount =
                BigDecimal.ZERO;

        BigDecimal productQuantity =
                BigDecimal.ZERO;

        List<ProductSaleEntity> productSalesList =
                productSaleRepository
                        .findByTenantIdAndBranchIdAndSaleTimeBetween(
                                tenantId,
                                branchId,
                                startOfDay,
                                endOfDay
                        );

        for (ProductSaleEntity sale :
                productSalesList) {

            if (sale.getTotalAmount() != null) {

                productAmount =
                        productAmount.add(
                                sale.getTotalAmount()
                        );
            }

            if (sale.getQuantity() != null) {

                productQuantity =
                        productQuantity.add(
                                sale.getQuantity()
                        );
            }
        }


        // =====================================================
        // PAYMENT BREAKDOWN
        // =====================================================

        BigDecimal cashSales =
                BigDecimal.ZERO;

        BigDecimal cardSales =
                BigDecimal.ZERO;

        BigDecimal upiSales =
                BigDecimal.ZERO;

        BigDecimal creditSales =
                BigDecimal.ZERO;


        // =====================================================
        // FUEL PAYMENTS
        // =====================================================

        for (FuelSaleEntity sale :
                fuelSalesList) {

            if (sale.getTotalAmount() == null ||
                    sale.getPaymentMethod() == null) {

                continue;
            }

            String method =
                    sale.getPaymentMethod()
                            .trim()
                            .toUpperCase();

            switch (method) {

                case "CASH":

                    cashSales =
                            cashSales.add(
                                    sale.getTotalAmount()
                            );

                    break;

                case "CARD":

                    cardSales =
                            cardSales.add(
                                    sale.getTotalAmount()
                            );

                    break;

                case "UPI":

                    upiSales =
                            upiSales.add(
                                    sale.getTotalAmount()
                            );

                    break;

                case "CREDIT":

                    creditSales =
                            creditSales.add(
                                    sale.getTotalAmount()
                            );

                    break;

                default:
                    break;
            }
        }


        // =====================================================
        // PRODUCT PAYMENTS
        // =====================================================

        for (ProductSaleEntity sale :
                productSalesList) {

            if (sale.getTotalAmount() == null ||
                    sale.getPaymentMode() == null) {

                continue;
            }

            String mode =
                    sale.getPaymentMode()
                            .trim()
                            .toUpperCase();

            switch (mode) {

                case "CASH":

                    cashSales =
                            cashSales.add(
                                    sale.getTotalAmount()
                            );

                    break;

                case "CARD":

                    cardSales =
                            cardSales.add(
                                    sale.getTotalAmount()
                            );

                    break;

                case "UPI":

                    upiSales =
                            upiSales.add(
                                    sale.getTotalAmount()
                            );

                    break;

                case "CREDIT":

                    creditSales =
                            creditSales.add(
                                    sale.getTotalAmount()
                            );

                    break;

                default:
                    break;
            }
        }


        // =====================================================
        // EXPENSES
        // =====================================================

        BigDecimal expenses =
                BigDecimal.ZERO;

        List<ExpenseEntity> expenseList =
                expenseRepository
                        .findByBranchIdAndExpenseDateBetween(
                                branchId,
                                date,
                                date
                        );

        for (ExpenseEntity expense :
                expenseList) {

            if (expense.getAmount() != null) {

                expenses =
                        expenses.add(
                                expense.getAmount()
                        );
            }
        }


        // =====================================================
        // SET REPORT
        // =====================================================

        report.setTotalFuelQuantity(
                fuelQuantity
        );

        report.setTotalFuelAmount(
                fuelAmount
        );

        report.setTotalProductQuantity(
                productQuantity.intValue()
        );

        report.setTotalProductAmount(
                productAmount
        );

        report.setCashSales(
                cashSales
        );

        report.setCardSales(
                cardSales
        );

        report.setUpiSales(
                upiSales
        );

        report.setCreditSales(
                creditSales
        );


        BigDecimal totalSales =
                fuelAmount.add(productAmount);

        report.setTotalSales(
                totalSales
        );

        report.setTotalExpenses(
                expenses
        );

        report.setNetAmount(
                totalSales.subtract(expenses)
        );

        return report;
    }


    // =========================================================
    // SALES RANGE
    // =========================================================

    @Override
    public List<DailySalesReportDTO> getSalesReportByDateRange(
            Long tenantId,
            Long branchId,
            LocalDate startDate,
            LocalDate endDate) {

        return java.util.Collections.emptyList();
    }


    // =========================================================
    // DASHBOARD KPIs
    // =========================================================

    @Override
    public DashboardKPIDTO getDashboardKPIs(
            Long tenantId,
            Long branchId,
            LocalDate date,
            String role) {

        DashboardKPIDTO kpi =
                new DashboardKPIDTO();

        kpi.setReportDate(date);
        kpi.setBranchId(branchId);


        // =====================================================
        // ROLE
        // =====================================================

        boolean isAdmin =
                "ADMIN".equalsIgnoreCase(role);

        boolean isManager =
                "MANAGER".equalsIgnoreCase(role);

        boolean isTenantOwner =
                "TENANT_OWNER".equalsIgnoreCase(role);

        boolean isAttendant =
                "ATTENDANT".equalsIgnoreCase(role);

        boolean canViewFinancialData =
                isAdmin ||
                isManager ||
                isTenantOwner;


        LocalDateTime startOfDay =
                date.atStartOfDay();

        LocalDateTime endOfDay =
                date.plusDays(1).atStartOfDay();


        // =====================================================
        // FUEL SALES
        // =====================================================

        BigDecimal fuelSales =
                BigDecimal.ZERO;

        BigDecimal fuelQuantity =
                BigDecimal.ZERO;

        List<FuelSaleEntity> fuelSalesList =
                fuelSaleRepository
                        .findByBranchIdAndSaleDateBetween(
                                branchId,
                                startOfDay,
                                endOfDay
                        );

        for (FuelSaleEntity sale :
                fuelSalesList) {

            if (sale.getTotalAmount() != null) {

                fuelSales =
                        fuelSales.add(
                                sale.getTotalAmount()
                        );
            }

            if (sale.getQuantity() != null) {

                fuelQuantity =
                        fuelQuantity.add(
                                sale.getQuantity()
                        );
            }
        }

        kpi.setTodayFuelSales(
                fuelSales
        );

        kpi.setTotalFuelDispensed(
                fuelQuantity
        );


        // =====================================================
        // PRODUCT SALES
        // =====================================================

        BigDecimal productSales =
                BigDecimal.ZERO;

        List<ProductSaleEntity> productSalesList =
                productSaleRepository
                        .findByTenantIdAndBranchIdAndSaleTimeBetween(
                                tenantId,
                                branchId,
                                startOfDay,
                                endOfDay
                        );

        for (ProductSaleEntity sale :
                productSalesList) {

            if (sale.getTotalAmount() != null) {

                productSales =
                        productSales.add(
                                sale.getTotalAmount()
                        );
            }
        }

        kpi.setTodayProductSales(
                productSales
        );


        // =====================================================
        // TOTAL SALES
        // =====================================================

        BigDecimal totalSales =
                fuelSales.add(productSales);

        kpi.setTodayTotalSales(
                totalSales
        );


        // =====================================================
        // PAYMENT DISTRIBUTION
        // =====================================================

        BigDecimal cashPayment =
                BigDecimal.ZERO;

        BigDecimal cardPayment =
                BigDecimal.ZERO;

        BigDecimal upiPayment =
                BigDecimal.ZERO;

        BigDecimal creditPayment =
                BigDecimal.ZERO;


        // =====================================================
        // FUEL PAYMENTS
        // =====================================================

        for (FuelSaleEntity sale :
                fuelSalesList) {

            if (sale.getTotalAmount() == null ||
                    sale.getPaymentMethod() == null) {

                continue;
            }

            String method =
                    sale.getPaymentMethod()
                            .trim()
                            .toUpperCase();

            switch (method) {

                case "CASH":

                    cashPayment =
                            cashPayment.add(
                                    sale.getTotalAmount()
                            );

                    break;

                case "CARD":

                    cardPayment =
                            cardPayment.add(
                                    sale.getTotalAmount()
                            );

                    break;

                case "UPI":

                    upiPayment =
                            upiPayment.add(
                                    sale.getTotalAmount()
                            );

                    break;

                case "CREDIT":

                    creditPayment =
                            creditPayment.add(
                                    sale.getTotalAmount()
                            );

                    break;

                default:
                    break;
            }
        }


        // =====================================================
        // PRODUCT PAYMENTS
        // =====================================================

        for (ProductSaleEntity sale :
                productSalesList) {

            if (sale.getTotalAmount() == null ||
                    sale.getPaymentMode() == null) {

                continue;
            }

            String mode =
                    sale.getPaymentMode()
                            .trim()
                            .toUpperCase();

            switch (mode) {

                case "CASH":

                    cashPayment =
                            cashPayment.add(
                                    sale.getTotalAmount()
                            );

                    break;

                case "CARD":

                    cardPayment =
                            cardPayment.add(
                                    sale.getTotalAmount()
                            );

                    break;

                case "UPI":

                    upiPayment =
                            upiPayment.add(
                                    sale.getTotalAmount()
                            );

                    break;

                case "CREDIT":

                    creditPayment =
                            creditPayment.add(
                                    sale.getTotalAmount()
                            );

                    break;

                default:
                    break;
            }
        }


        kpi.setTodayCashSales(
                cashPayment
        );


        Map<String, BigDecimal>
                paymentDistribution =
                new HashMap<>();

        paymentDistribution.put(
                "Cash",
                cashPayment
        );

        paymentDistribution.put(
                "Card",
                cardPayment
        );

        paymentDistribution.put(
                "UPI",
                upiPayment
        );

        paymentDistribution.put(
                "Credit",
                creditPayment
        );

        kpi.setPaymentMethodDistribution(
                paymentDistribution
        );


        // =====================================================
        // SALES BREAKDOWN
        // =====================================================

        Map<String, BigDecimal>
                salesBreakdown =
                new HashMap<>();

        salesBreakdown.put(
                "Fuel Sales",
                fuelSales
        );

        salesBreakdown.put(
                "Product Sales",
                productSales
        );

        kpi.setSalesBreakdown(
                salesBreakdown
        );


        // =====================================================
        // TANK STATUS
        // =====================================================

        List<FuelTankEntity> tanks =
                fuelTankRepository
                        .findByBranchIdAndTenantId(
                                branchId,
                                tenantId
                        );

        int activeTanks = 0;

        int lowStockTanks = 0;

        for (FuelTankEntity tank :
                tanks) {

            if (Boolean.TRUE.equals(
                    tank.getIsActive())) {

                activeTanks++;

                if (tank.getCapacity() != null &&
                        tank.getCurrentLevel() != null) {

                    double capacity =
                            tank.getCapacity();

                    double currentLevel =
                            tank.getCurrentLevel()
                                    .doubleValue();

                    if (capacity > 0 &&
                            currentLevel <
                                    capacity * 0.20) {

                        lowStockTanks++;
                    }
                }
            }
        }

        kpi.setActiveTanks(
                activeTanks
        );

        kpi.setLowStockTanks(
                lowStockTanks
        );


        // =====================================================
        // CREDIT CUSTOMERS
        // =====================================================

        if (canViewFinancialData) {

            /*
             * IMPORTANT:
             *
             * CreditCustomerRepository does NOT have
             * findByBranchId().
             *
             * The PMS is tenant + branch based, so use:
             *
             * findByTenantIdAndBranchId()
             */

            List<CreditCustomerEntity>
                    creditCustomers =
                    creditCustomerRepository
                            .findByTenantIdAndBranchId(
                                    tenantId,
                                    branchId
                            );


            int totalCreditCustomers = 0;

            BigDecimal totalOutstanding =
                    BigDecimal.ZERO;

            int pendingPayments = 0;


            for (CreditCustomerEntity customer :
                    creditCustomers) {

                /*
                 * CreditCustomerEntity uses:
                 *
                 * private String status;
                 *
                 * It does NOT have CustomerStatus enum.
                 */

                if (!"ACTIVE".equalsIgnoreCase(
                        customer.getStatus())) {

                    continue;
                }


                totalCreditCustomers++;


                /*
                 * CreditCustomerEntity uses
                 * currentBalance as the outstanding
                 * customer balance.
                 */

                BigDecimal outstanding =
                        customer.getCurrentBalance();

                if (outstanding == null) {

                    outstanding =
                            BigDecimal.ZERO;
                }


                totalOutstanding =
                        totalOutstanding.add(
                                outstanding
                        );


                if (outstanding.compareTo(
                        BigDecimal.ZERO) > 0) {

                    pendingPayments++;
                }
            }


            kpi.setTotalCreditCustomers(
                    totalCreditCustomers
            );

            kpi.setTotalOutstanding(
                    totalOutstanding
            );

            kpi.setPendingPayments(
                    pendingPayments
            );

        } else {

            kpi.setTotalCreditCustomers(
                    0
            );

            kpi.setTotalOutstanding(
                    BigDecimal.ZERO
            );

            kpi.setPendingPayments(
                    0
            );
        }


        // =====================================================
        // STAFF
        // =====================================================

        List<com.pms.entity.StaffDetailsEntity>
                activeStaffList =
                staffDetailsRepository
                        .findByBranchIdAndIsActiveTrue(
                                branchId
                        );

        kpi.setActiveStaff(
                activeStaffList.size()
        );

        /*
         * Temporary value.
         *
         * Later connect this with shift/attendance.
         */

        kpi.setOnDutyStaff(
                activeStaffList.size()
        );


        // =====================================================
        // EXPENSES
        // =====================================================

        BigDecimal todayExpenses =
                BigDecimal.ZERO;

        int pendingExpenseApprovals = 0;

        List<ExpenseEntity>
                todayExpensesList =
                expenseRepository
                        .findByBranchIdAndExpenseDateBetween(
                                branchId,
                                date,
                                date
                        );


        for (ExpenseEntity expense :
                todayExpensesList) {

            if (expense.getAmount() != null) {

                todayExpenses =
                        todayExpenses.add(
                                expense.getAmount()
                        );
            }


            if (canViewFinancialData &&
                    ExpenseEntity.ExpenseStatus.PENDING
                            .equals(expense.getStatus())) {

                pendingExpenseApprovals++;
            }
        }


        kpi.setTodayExpenses(
                todayExpenses
        );

        kpi.setPendingExpenseApprovals(
                canViewFinancialData
                        ? pendingExpenseApprovals
                        : 0
        );


        // =====================================================
        // CASH REGISTER
        // =====================================================

        BigDecimal cashInHand =
                BigDecimal.ZERO;

        String registerStatus =
                "CLOSED";


        if (canViewFinancialData) {

            List<com.pms.entity.CashRegisterEntity>
                    cashRegisters =
                    cashRegisterRepository
                            .findByBranchId(
                                    branchId
                            );


            for (com.pms.entity.CashRegisterEntity register :
                    cashRegisters) {

                if (!date.equals(
                        register.getRegisterDate())) {

                    continue;
                }


                if (register.getCashSales() != null) {

                    cashInHand =
                            cashInHand.add(
                                    register.getCashSales()
                            );
                }


                if (register.getOpeningBalance() != null) {

                    cashInHand =
                            cashInHand.add(
                                    register.getOpeningBalance()
                            );
                }


                if (com.pms.entity.CashRegisterEntity.RegisterStatus.OPEN
                        .equals(register.getStatus())) {

                    registerStatus =
                            "OPEN";
                }
            }
        }


        kpi.setCashInHand(
                cashInHand
        );

        kpi.setRegisterStatus(
                registerStatus
        );


        // =====================================================
        // EXPENSE CATEGORIES
        // =====================================================

        Map<String, BigDecimal>
                expenseCategories =
                new HashMap<>();


        for (ExpenseEntity expense :
                todayExpensesList) {

            if (expense.getAmount() == null ||
                    expense.getExpenseCategory() == null) {

                continue;
            }


            String category =
                    expense.getExpenseCategory()
                            .name();


            expenseCategories.put(
                    category,
                    expenseCategories.getOrDefault(
                            category,
                            BigDecimal.ZERO
                    ).add(
                            expense.getAmount()
                    )
            );
        }


        kpi.setExpenseCategories(
                expenseCategories
        );


        return kpi;
    }


    // =========================================================
    // FUEL CONSUMPTION TREND
    // =========================================================

    @Override
    public List<Object[]> getFuelConsumptionTrend(
            Long tenantId,
            Long branchId,
            int days) {

        return java.util.Collections.emptyList();
    }


    // =========================================================
    // STAFF PERFORMANCE
    // =========================================================

    @Override
    public List<Object[]> getStaffPerformance(
            Long tenantId,
            Long branchId,
            LocalDate startDate,
            LocalDate endDate) {

        return java.util.Collections.emptyList();
    }
}