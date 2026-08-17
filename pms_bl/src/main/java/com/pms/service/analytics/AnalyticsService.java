package com.pms.service.analytics;

import com.pms.entity.FuelSaleEntity;
import com.pms.entity.ProductSaleEntity;
import com.pms.repository.FuelSaleRepository;
import com.pms.repository.ProductSaleRepository;
import com.pms.repository.ExpenseRepository;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AnalyticsService {

    @Autowired
    private FuelSaleRepository fuelSaleRepository;

    @Autowired
    private ProductSaleRepository productSaleRepository;

    @Autowired
    private ExpenseRepository expenseRepository;

    /**
     * Get comprehensive dashboard analytics
     */
    public Map<String, Object> getDashboardAnalytics(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> analytics = new HashMap<>();

        // Sales Analytics
        analytics.put("salesAnalytics", getSalesAnalytics(tenantId, branchId, startDate, endDate));
        
        // Performance Metrics
        analytics.put("performanceMetrics", getPerformanceMetrics(tenantId, branchId, startDate, endDate));
        
        // Trend Analysis
        analytics.put("trendAnalysis", getTrendAnalysis(tenantId, branchId, startDate, endDate));
        
        // Customer Analytics
        analytics.put("customerAnalytics", getCustomerAnalytics(tenantId, branchId, startDate, endDate));
        
        // Inventory Analytics
        analytics.put("inventoryAnalytics", getInventoryAnalytics(tenantId, branchId));
        
        // Financial Analytics
        analytics.put("financialAnalytics", getFinancialAnalytics(tenantId, branchId, startDate, endDate));

        return analytics;
    }

    /**
     * Sales Analytics
     */
    public Map<String, Object> getSalesAnalytics(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> sales = new HashMap<>();

        // Fuel Sales
        List<FuelSaleEntity> fuelSales = fuelSaleRepository.findByTenantIdAndBranchIdAndSaleDateBetween(
            tenantId, branchId, startDate.atStartOfDay(), endDate.atTime(23, 59));

        BigDecimal fuelRevenue = fuelSales.stream()
            .map(FuelSaleEntity::getTotalAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal fuelVolume = fuelSales.stream()
            .map(FuelSaleEntity::getQuantity)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Product Sales
        List<ProductSaleEntity> productSales = productSaleRepository.findByTenantIdAndBranchIdAndSaleTimeBetween(
            tenantId, branchId, startDate.atStartOfDay(), endDate.atTime(23, 59));

        BigDecimal productRevenue = productSales.stream()
            .map(ProductSaleEntity::getTotalAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Total Sales
        BigDecimal totalRevenue = fuelRevenue.add(productRevenue);

        sales.put("fuelRevenue", fuelRevenue);
        sales.put("fuelVolume", fuelVolume);
        sales.put("productRevenue", productRevenue);
        sales.put("totalRevenue", totalRevenue);
        sales.put("fuelTransactions", fuelSales.size());
        sales.put("productTransactions", productSales.size());
        sales.put("totalTransactions", fuelSales.size() + productSales.size());

        // Average Transaction Value
        int totalTxCount = fuelSales.size() + productSales.size();
        BigDecimal avgTransactionValue = totalTxCount > 0 ? 
            totalRevenue.divide(BigDecimal.valueOf(totalTxCount), 2, RoundingMode.HALF_UP) : BigDecimal.ZERO;
        sales.put("averageTransactionValue", avgTransactionValue);

        return sales;
    }

    /**
     * Performance Metrics
     */
    private Map<String, Object> getPerformanceMetrics(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> metrics = new HashMap<>();

        // Daily Performance
        Map<String, BigDecimal> dailyRevenue = new HashMap<>();
        LocalDate current = startDate;
        while (!current.isAfter(endDate)) {
            LocalDate date = current;
            BigDecimal dayRevenue = getDailyRevenue(tenantId, branchId, date);
            dailyRevenue.put(date.format(DateTimeFormatter.ISO_LOCAL_DATE), dayRevenue);
            current = current.plusDays(1);
        }

        // Best and Worst Performing Days
        Map.Entry<String, BigDecimal> bestDay = dailyRevenue.entrySet().stream()
            .max(Map.Entry.comparingByValue()).orElse(null);
        Map.Entry<String, BigDecimal> worstDay = dailyRevenue.entrySet().stream()
            .min(Map.Entry.comparingByValue()).orElse(null);

        // Hourly Performance
        Map<Integer, BigDecimal> hourlyRevenue = getHourlyRevenue(tenantId, branchId, startDate, endDate);

        // Peak Hours
        Map.Entry<Integer, BigDecimal> peakHour = hourlyRevenue.entrySet().stream()
            .max(Map.Entry.comparingByValue()).orElse(null);

        metrics.put("dailyRevenue", dailyRevenue);
        metrics.put("bestDay", bestDay != null ? bestDay.getKey() : null);
        metrics.put("bestDayRevenue", bestDay != null ? bestDay.getValue() : BigDecimal.ZERO);
        metrics.put("worstDay", worstDay != null ? worstDay.getKey() : null);
        metrics.put("worstDayRevenue", worstDay != null ? worstDay.getValue() : BigDecimal.ZERO);
        metrics.put("hourlyRevenue", hourlyRevenue);
        metrics.put("peakHour", peakHour != null ? peakHour.getKey() : null);
        metrics.put("peakHourRevenue", peakHour != null ? peakHour.getValue() : BigDecimal.ZERO);

        return metrics;
    }

    /**
     * Trend Analysis
     */
    private Map<String, Object> getTrendAnalysis(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> trends = new HashMap<>();

        // Week-over-Week Comparison
        Map<String, BigDecimal> weekComparison = getWeekOverWeekComparison(tenantId, branchId, startDate, endDate);

        // Month-over-Month Comparison
        Map<String, BigDecimal> monthComparison = getMonthOverMonthComparison(tenantId, branchId, startDate, endDate);

        // Year-over-Year Comparison
        Map<String, BigDecimal> yearComparison = getYearOverYearComparison(tenantId, branchId, startDate, endDate);

        // Fuel Type Trends
        Map<String, BigDecimal> fuelTypeTrends = getFuelTypeTrends(tenantId, branchId, startDate, endDate);

        // Payment Method Trends
        Map<String, BigDecimal> paymentTrends = getPaymentMethodTrends(tenantId, branchId, startDate, endDate);

        trends.put("weekComparison", weekComparison);
        trends.put("monthComparison", monthComparison);
        trends.put("yearComparison", yearComparison);
        trends.put("fuelTypeTrends", fuelTypeTrends);
        trends.put("paymentTrends", paymentTrends);

        return trends;
    }

    /**
     * Customer Analytics
     */
    private Map<String, Object> getCustomerAnalytics(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> customer = new HashMap<>();

        // Customer Segmentation
        Map<String, Long> customerSegments = getCustomerSegments(tenantId, branchId, startDate, endDate);

        // Repeat Customer Rate
        double repeatCustomerRate = getRepeatCustomerRate(tenantId, branchId, startDate, endDate);

        // Average Customer Value
        BigDecimal avgCustomerValue = getAverageCustomerValue(tenantId, branchId, startDate, endDate);

        // Customer Retention
        double customerRetentionRate = getCustomerRetentionRate(tenantId, branchId, startDate, endDate);

        customer.put("customerSegments", customerSegments);
        customer.put("repeatCustomerRate", repeatCustomerRate);
        customer.put("averageCustomerValue", avgCustomerValue);
        customer.put("customerRetentionRate", customerRetentionRate);

        return customer;
    }

    /**
     * Inventory Analytics
     */
    private Map<String, Object> getInventoryAnalytics(Long tenantId, Long branchId) {
        Map<String, Object> inventory = new HashMap<>();

        // Stock Levels
        Map<String, Object> stockLevels = getCurrentStockLevels(tenantId, branchId);

        // Stock Turnover
        Map<String, BigDecimal> stockTurnover = getStockTurnover(tenantId, branchId);

        // Low Stock Alerts
        List<Map<String, Object>> lowStockAlerts = getLowStockAlerts(tenantId, branchId);

        inventory.put("stockLevels", stockLevels);
        inventory.put("stockTurnover", stockTurnover);
        inventory.put("lowStockAlerts", lowStockAlerts);

        return inventory;
    }

    /**
     * Financial Analytics
     */
    private Map<String, Object> getFinancialAnalytics(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> financial = new HashMap<>();

        // Revenue Breakdown
        Map<String, BigDecimal> revenueBreakdown = getRevenueBreakdown(tenantId, branchId, startDate, endDate);

        // Expense Analysis
        Map<String, BigDecimal> expenseBreakdown = getExpenseBreakdown(tenantId, branchId, startDate, endDate);

        // Profit Analysis
        Map<String, BigDecimal> profitAnalysis = getProfitAnalysis(tenantId, branchId, startDate, endDate);

        // Cash Flow
        Map<String, BigDecimal> cashFlow = getCashFlow(tenantId, branchId, startDate, endDate);

        financial.put("revenueBreakdown", revenueBreakdown);
        financial.put("expenseBreakdown", expenseBreakdown);
        financial.put("profitAnalysis", profitAnalysis);
        financial.put("cashFlow", cashFlow);

        return financial;
    }

    /**
     * Sales Forecasting
     */
    public Map<String, Object> getSalesForecast(Long tenantId, Long branchId, int daysAhead) {
        Map<String, Object> forecast = new HashMap<>();

        // Historical data for the last 30 days
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(30);

        List<BigDecimal> historicalRevenue = new ArrayList<>();
        LocalDate current = startDate;
        while (!current.isAfter(endDate)) {
            historicalRevenue.add(getDailyRevenue(tenantId, branchId, current));
            current = current.plusDays(1);
        }

        // Simple moving average forecast
        BigDecimal movingAverage = historicalRevenue.stream()
            .reduce(BigDecimal.ZERO, BigDecimal::add)
            .divide(BigDecimal.valueOf(historicalRevenue.size()), 2, RoundingMode.HALF_UP);

        // Trend calculation
        BigDecimal trend = calculateTrend(historicalRevenue);

        // Generate forecast
        Map<String, BigDecimal> forecastData = new HashMap<>();
        for (int i = 1; i <= daysAhead; i++) {
            LocalDate forecastDate = endDate.plusDays(i);
            BigDecimal forecastValue = movingAverage.add(trend.multiply(BigDecimal.valueOf(i)));
            forecastData.put(forecastDate.format(DateTimeFormatter.ISO_LOCAL_DATE), forecastValue);
        }

        forecast.put("forecast", forecastData);
        forecast.put("movingAverage", movingAverage);
        forecast.put("trend", trend);
        forecast.put("confidence", calculateConfidence(historicalRevenue));

        return forecast;
    }

    // Helper methods
    private BigDecimal getDailyRevenue(Long tenantId, Long branchId, LocalDate date) {
        LocalDateTime start = date.atStartOfDay();
        LocalDateTime end = date.atTime(23, 59);

        BigDecimal fuelRevenue = fuelSaleRepository.findByTenantIdAndBranchIdAndSaleDateBetween(tenantId, branchId, start, end)
            .stream()
            .map(FuelSaleEntity::getTotalAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal productRevenue = productSaleRepository.findByTenantIdAndBranchIdAndSaleTimeBetween(tenantId, branchId, start, end)
            .stream()
            .map(ProductSaleEntity::getTotalAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        return fuelRevenue.add(productRevenue);
    }

    private Map<Integer, BigDecimal> getHourlyRevenue(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        Map<Integer, BigDecimal> hourlyRevenue = new HashMap<>();
        
        for (int hour = 0; hour < 24; hour++) {
            BigDecimal hourRevenue = BigDecimal.ZERO;
            
            // Aggregate fuel sales for this hour
            List<FuelSaleEntity> fuelSales = fuelSaleRepository.findByTenantIdAndBranchIdAndSaleDateBetween(
                tenantId, branchId, startDate.atStartOfDay(), endDate.atTime(23, 59));
            
            for (FuelSaleEntity sale : fuelSales) {
                int saleHour = sale.getSaleDate().getHour();
                if (saleHour == hour) {
                    hourRevenue = hourRevenue.add(sale.getTotalAmount());
                }
            }
            
            hourlyRevenue.put(hour, hourRevenue);
        }
        
        return hourlyRevenue;
    }

    private Map<String, BigDecimal> getWeekOverWeekComparison(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        Map<String, BigDecimal> comparison = new HashMap<>();
        
        // Current week
        BigDecimal currentWeekRevenue = BigDecimal.ZERO;
        LocalDate current = startDate;
        while (!current.isAfter(endDate)) {
            currentWeekRevenue = currentWeekRevenue.add(getDailyRevenue(tenantId, branchId, current));
            current = current.plusDays(1);
        }
        
        // Previous week (same days, previous week)
        LocalDate prevWeekStart = startDate.minusWeeks(1);
        LocalDate prevWeekEnd = endDate.minusWeeks(1);
        BigDecimal previousWeekRevenue = BigDecimal.ZERO;
        current = prevWeekStart;
        while (!current.isAfter(prevWeekEnd)) {
            previousWeekRevenue = previousWeekRevenue.add(getDailyRevenue(tenantId, branchId, current));
            current = current.plusDays(1);
        }
        
        comparison.put("currentWeek", currentWeekRevenue);
        comparison.put("previousWeek", previousWeekRevenue);
        
        BigDecimal change = currentWeekRevenue.subtract(previousWeekRevenue);
        BigDecimal changePercent = previousWeekRevenue.compareTo(BigDecimal.ZERO) > 0 ?
            change.divide(previousWeekRevenue, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)) : BigDecimal.ZERO;
        
        comparison.put("change", change);
        comparison.put("changePercent", changePercent);
        
        return comparison;
    }

    private Map<String, BigDecimal> getMonthOverMonthComparison(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        // Similar implementation for month-over-month comparison
        return new HashMap<>();
    }

    private Map<String, BigDecimal> getYearOverYearComparison(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        // Similar implementation for year-over-year comparison
        return new HashMap<>();
    }

    private Map<String, BigDecimal> getFuelTypeTrends(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        List<FuelSaleEntity> fuelSales = fuelSaleRepository.findByTenantIdAndBranchIdAndSaleDateBetween(
            tenantId, branchId, startDate.atStartOfDay(), endDate.atTime(23, 59));
        
        Map<String, BigDecimal> fuelTypeRevenue = fuelSales.stream()
            .collect(Collectors.groupingBy(
                sale -> sale.getFuelType().getName(),
                Collectors.mapping(FuelSaleEntity::getTotalAmount, Collectors.reducing(BigDecimal.ZERO, BigDecimal::add))
            ));
        
        return fuelTypeRevenue;
    }

    private Map<String, BigDecimal> getPaymentMethodTrends(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        Map<String, BigDecimal> paymentTrends = new HashMap<>();
        
        // Aggregate payment methods from both fuel and product sales
        // Implementation would group by payment method and sum amounts
        
        return paymentTrends;
    }

    private Map<String, Long> getCustomerSegments(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        // Customer segmentation logic
        return new HashMap<>();
    }

    private double getRepeatCustomerRate(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        // Calculate repeat customer rate
        return 0.0;
    }

    private BigDecimal getAverageCustomerValue(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        // Calculate average customer value
        return BigDecimal.ZERO;
    }

    private double getCustomerRetentionRate(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        // Calculate customer retention rate
        return 0.0;
    }

    private Map<String, Object> getCurrentStockLevels(Long tenantId, Long branchId) {
        // Get current stock levels
        return new HashMap<>();
    }

    private Map<String, BigDecimal> getStockTurnover(Long tenantId, Long branchId) {
        // Calculate stock turnover
        return new HashMap<>();
    }

    private List<Map<String, Object>> getLowStockAlerts(Long tenantId, Long branchId) {
        // Get low stock alerts
        return new ArrayList<>();
    }

    private Map<String, BigDecimal> getRevenueBreakdown(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        // Get revenue breakdown by category
        return new HashMap<>();
    }

    private Map<String, BigDecimal> getExpenseBreakdown(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        // Get expense breakdown by category
        return new HashMap<>();
    }

    private Map<String, BigDecimal> getProfitAnalysis(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        // Get profit analysis
        return new HashMap<>();
    }

    private Map<String, BigDecimal> getCashFlow(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        // Get cash flow analysis
        return new HashMap<>();
    }

    private BigDecimal calculateTrend(List<BigDecimal> values) {
        if (values.size() < 2) return BigDecimal.ZERO;
        
        // Simple linear regression for trend
        BigDecimal sumX = BigDecimal.ZERO;
        BigDecimal sumY = BigDecimal.ZERO;
        BigDecimal sumXY = BigDecimal.ZERO;
        BigDecimal sumX2 = BigDecimal.ZERO;
        
        for (int i = 0; i < values.size(); i++) {
            BigDecimal x = BigDecimal.valueOf(i);
            BigDecimal y = values.get(i);
            sumX = sumX.add(x);
            sumY = sumY.add(y);
            sumXY = sumXY.add(x.multiply(y));
            sumX2 = sumX2.add(x.multiply(x));
        }
        
        BigDecimal n = BigDecimal.valueOf(values.size());
        BigDecimal numerator = sumXY.multiply(n).subtract(sumX.multiply(sumY));
        BigDecimal denominator = sumX2.multiply(n).subtract(sumX.multiply(sumX));
        
        return denominator.compareTo(BigDecimal.ZERO) != 0 ? 
            numerator.divide(denominator, 4, RoundingMode.HALF_UP) : BigDecimal.ZERO;
    }

    private BigDecimal calculateConfidence(List<BigDecimal> values) {
        // Calculate confidence based on variance
        if (values.size() < 2) return BigDecimal.ZERO;
        
        BigDecimal mean = values.stream()
            .reduce(BigDecimal.ZERO, BigDecimal::add)
            .divide(BigDecimal.valueOf(values.size()), 2, RoundingMode.HALF_UP);
        
        BigDecimal variance = values.stream()
            .map(value -> value.subtract(mean).pow(2))
            .reduce(BigDecimal.ZERO, BigDecimal::add)
            .divide(BigDecimal.valueOf(values.size()), 4, RoundingMode.HALF_UP);
        
        // Lower variance = higher confidence
        BigDecimal confidence = BigDecimal.ONE.subtract(
            variance.divide(mean.pow(2).add(BigDecimal.ONE), 4, RoundingMode.HALF_UP)
        );
        
        return confidence.max(BigDecimal.ZERO).min(BigDecimal.ONE);
    }
}
