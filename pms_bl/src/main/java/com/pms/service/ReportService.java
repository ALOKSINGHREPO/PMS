package com.pms.service;

import com.pms.dto.DailySalesReportDTO;
import com.pms.dto.DashboardKPIDTO;
import java.time.LocalDate;
import java.util.List;

public interface ReportService {
    
    DailySalesReportDTO getDailySalesReport(Long branchId, LocalDate date);
    
    List<DailySalesReportDTO> getSalesReportByDateRange(Long branchId, LocalDate startDate, LocalDate endDate);
    
    DashboardKPIDTO getDashboardKPIs(Long branchId, LocalDate date, String role);
    
    List<Object[]> getFuelConsumptionTrend(Long branchId, int days);
    
    List<Object[]> getStaffPerformance(Long branchId, LocalDate startDate, LocalDate endDate);
}
