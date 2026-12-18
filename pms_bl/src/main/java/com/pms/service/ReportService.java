package com.pms.service;

import com.pms.dto.DailySalesReportDTO;
import com.pms.dto.DashboardKPIDTO;

import java.time.LocalDate;
import java.util.List;

public interface ReportService {

    DailySalesReportDTO getDailySalesReport(
            Long tenantId,
            Long branchId,
            LocalDate date
    );

    List<DailySalesReportDTO> getSalesReportByDateRange(
            Long tenantId,
            Long branchId,
            LocalDate startDate,
            LocalDate endDate
    );

    DashboardKPIDTO getDashboardKPIs(
            Long tenantId,
            Long branchId,
            LocalDate date,
            String role
    );

    List<Object[]> getFuelConsumptionTrend(
            Long tenantId,
            Long branchId,
            int days
    );

    List<Object[]> getStaffPerformance(
            Long tenantId,
            Long branchId,
            LocalDate startDate,
            LocalDate endDate
    );
}