package com.pms.controller;

import com.pms.dto.DailySalesReportDTO;
import com.pms.dto.DashboardKPIDTO;
import com.pms.service.ReportService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@Tag(name = "Reports", description = "Reporting and analytics")
@RequestMapping("/api/reports")
public class ReportController {

    @Autowired
    private ReportService reportService;

    // =========================================================
    // DAILY SALES
    // =========================================================

    @Operation(summary = "Get daily sales report")
    @GetMapping("/daily-sales")
    public ResponseEntity<DailySalesReportDTO> getDailySalesReport(
            @RequestParam Long tenantId,
            @RequestParam Long branchId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date) {

        return ResponseEntity.ok(
                reportService.getDailySalesReport(
                        tenantId,
                        branchId,
                        date
                )
        );
    }

    // =========================================================
    // SALES RANGE
    // =========================================================

    @Operation(summary = "Get sales report by date range")
    @GetMapping("/sales-range")
    public ResponseEntity<List<DailySalesReportDTO>> getSalesReportByDateRange(
            @RequestParam Long tenantId,
            @RequestParam Long branchId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        return ResponseEntity.ok(
                reportService.getSalesReportByDateRange(
                        tenantId,
                        branchId,
                        startDate,
                        endDate
                )
        );
    }

    // =========================================================
    // DASHBOARD KPI
    // =========================================================

    @Operation(summary = "Get dashboard KPIs")
    @GetMapping("/dashboard-kpis")
    public ResponseEntity<DashboardKPIDTO> getDashboardKPIs(
            @RequestParam Long tenantId,
            @RequestParam Long branchId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate date,
            @RequestParam(required = false) String role) {

        return ResponseEntity.ok(
                reportService.getDashboardKPIs(
                        tenantId,
                        branchId,
                        date,
                        role
                )
        );
    }

    // =========================================================
    // FUEL CONSUMPTION
    // =========================================================

    @Operation(summary = "Get fuel consumption trend")
    @GetMapping("/fuel-consumption-trend")
    public ResponseEntity<List<Object[]>> getFuelConsumptionTrend(
            @RequestParam Long tenantId,
            @RequestParam Long branchId,
            @RequestParam int days) {

        return ResponseEntity.ok(
                reportService.getFuelConsumptionTrend(
                        tenantId,
                        branchId,
                        days
                )
        );
    }

    // =========================================================
    // STAFF PERFORMANCE
    // =========================================================

    @Operation(summary = "Get staff performance")
    @GetMapping("/staff-performance")
    public ResponseEntity<List<Object[]>> getStaffPerformance(
            @RequestParam Long tenantId,
            @RequestParam Long branchId,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate startDate,
            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate endDate) {

        return ResponseEntity.ok(
                reportService.getStaffPerformance(
                        tenantId,
                        branchId,
                        startDate,
                        endDate
                )
        );
    }
}