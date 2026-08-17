package com.pms.controller;

import com.pms.dto.*;
import com.pms.entity.FuelTankEntity;
import com.pms.service.*;
import com.pms.service.analytics.AnalyticsService;
import com.pms.service.hardware.PumpService;
import com.pms.utility.MapUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@Tag(name = "Mobile API", description = "Mobile application endpoints")
@RequestMapping("/api/mobile")
@CrossOrigin(origins = "*")
public class MobileController {

    @Autowired
    private FuelSaleService fuelSaleService;

    @Autowired
    private ProductSaleService productSaleService;

    @Autowired
    private FuelTankService fuelTankService;

    @Autowired
    private AnalyticsService analyticsService;

    @Autowired
    private PumpService pumpService;

    @Autowired
    private AuthService authService;

    /**
     * Mobile Dashboard Data
     */
    @Operation(summary = "Get mobile dashboard data")
    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getMobileDashboard(
            @RequestParam Long tenantId,
            @RequestParam Long branchId,
            @RequestParam(required = false) String date) {
        
        LocalDate targetDate = date != null ? LocalDate.parse(date) : LocalDate.now();
        
        Map<String, Object> dashboard = new HashMap<>();
        
        try {
            // Today's Summary
            Map<String, Object> todaySummary = getTodaySummary(tenantId, branchId, targetDate);
            dashboard.put("todaySummary", todaySummary);
            
            // Quick Stats
            Map<String, Object> quickStats = getQuickStats(tenantId, branchId);
            dashboard.put("quickStats", quickStats);
            
            // Recent Activities
            List<Map<String, Object>> recentActivities = getRecentActivities(tenantId, branchId);
            dashboard.put("recentActivities", recentActivities);
            
            // Pump Statuses
            Map<Long, PumpStatusDTO> pumpStatuses = pumpService.getAllPumpStatuses();
            dashboard.put("pumpStatuses", pumpStatuses);
            
            // Stock Alerts
            List<Map<String, Object>> stockAlerts = getStockAlerts(tenantId, branchId);
            dashboard.put("stockAlerts", stockAlerts);
            
            return ResponseEntity.ok(dashboard);
            
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(MapUtil.mapOf("error", e.getMessage()));
        }
    }

    /**
     * Quick Sale Recording
     */
    @Operation(summary = "Record quick fuel sale")
    @PostMapping("/fuel-sale")
    public ResponseEntity<Map<String, Object>> recordQuickFuelSale(@RequestBody MobileFuelSaleDTO saleDTO) {
        try {
            // Convert to regular DTO
            FuelSaleDTO fuelSaleDTO = convertToFuelSaleDTO(saleDTO);
            
            // Record sale
            FuelSaleDTO sale = fuelSaleService.recordSale(fuelSaleDTO);
            
            // Print receipt if requested
            if (saleDTO.isPrintReceipt()) {
                // Trigger receipt printing
            }
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("saleId", sale.getId());
            response.put("totalAmount", sale.getTotalAmount());
            response.put("message", "Fuel sale recorded successfully");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(MapUtil.mapOf(
                "success", false,
                "error", e.getMessage()
            ));
        }
    }

    /**
     * Quick Product Sale
     */
    @Operation(summary = "Record quick product sale")
    @PostMapping("/product-sale")
    public ResponseEntity<Map<String, Object>> recordQuickProductSale(@RequestBody MobileProductSaleDTO saleDTO) {
        try {
            // Convert to regular DTO
            ProductSaleDTO productSaleDTO = convertToProductSaleDTO(saleDTO);
            
            // Record sale
            ProductSaleDTO sale = productSaleService.recordSale(productSaleDTO);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("saleId", sale.getSaleId());
            response.put("totalAmount", sale.getTotalAmount());
            response.put("message", "Product sale recorded successfully");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(MapUtil.mapOf(
                "success", false,
                "error", e.getMessage()
            ));
        }
    }

    /**
     * Pump Control
     */
    @Operation(summary = "Control pump operations")
    @PostMapping("/pump/{action}")
    public ResponseEntity<Map<String, Object>> controlPump(
            @PathVariable String action,
            @RequestParam Long dispenserId,
            @RequestBody(required = false) Map<String, Object> params) {
        
        try {
            Map<String, Object> response = new HashMap<>();
            
            switch (action.toLowerCase()) {
                case "start":
                    Double amount = params != null ? (Double) params.get("amount") : 0.0;
                    String paymentType = params != null ? (String) params.get("paymentType") : "CASH";
                    
                    pumpService.startFueling(dispenserId, amount, paymentType);
                    response.put("status", "started");
                    response.put("dispenserId", dispenserId);
                    break;
                    
                case "stop":
                    pumpService.stopFueling(dispenserId);
                    response.put("status", "stopped");
                    response.put("dispenserId", dispenserId);
                    break;
                    
                case "status":
                    PumpStatusDTO status = pumpService.getPumpStatus(dispenserId);
                    response.put("status", status);
                    break;
                    
                default:
                    return ResponseEntity.badRequest().body(MapUtil.mapOf("error", "Invalid action"));
            }
            
            response.put("success", true);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(MapUtil.mapOf(
                "success", false,
                "error", e.getMessage()
            ));
        }
    }

    /**
     * Stock Information
     */
    @Operation(summary = "Get stock information")
    @GetMapping("/stock")
    public ResponseEntity<Map<String, Object>> getStockInfo(
            @RequestParam Long tenantId,
            @RequestParam Long branchId) {
        
        try {
            Map<String, Object> stockInfo = new HashMap<>();
            
            // Fuel Tanks
            List<FuelTankEntity> fuelTanks = fuelTankService.findByTenantIdAndBranchId(tenantId, branchId);
            List<Map<String, Object>> tankInfo = new ArrayList<>();
            
            for (FuelTankEntity tank : fuelTanks) {
                Map<String, Object> tankData = new HashMap<>();
                tankData.put("id", tank.getId());
                tankData.put("name", tank.getName());
                tankData.put("fuelType", tank.getFuelType().getName());
                tankData.put("currentStock", tank.getCurrentStock());
                tankData.put("capacity", tank.getCapacity());
                tankData.put("percentage", (tank.getCurrentStock() / tank.getCapacity()) * 100);
                tankData.put("status", getStockStatus(tank.getCurrentStock(), tank.getCapacity()));
                tankInfo.add(tankData);
            }
            
            stockInfo.put("fuelTanks", tankInfo);
            stockInfo.put("lastUpdated", LocalDateTime.now());
            
            return ResponseEntity.ok(stockInfo);
            
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(MapUtil.mapOf("error", e.getMessage()));
        }
    }

    /**
     * Sales Reports
     */
    @Operation(summary = "Get sales reports for mobile")
    @GetMapping("/reports/sales")
    public ResponseEntity<Map<String, Object>> getSalesReports(
            @RequestParam Long tenantId,
            @RequestParam Long branchId,
            @RequestParam String period) {
        
        try {
            LocalDate endDate = LocalDate.now();
            LocalDate startDate;
            
            switch (period.toLowerCase()) {
                case "today":
                    startDate = endDate;
                    break;
                case "week":
                    startDate = endDate.minusWeeks(1);
                    break;
                case "month":
                    startDate = endDate.minusMonths(1);
                    break;
                default:
                    startDate = endDate.minusDays(7);
            }
            
            Map<String, Object> reports = analyticsService.getDashboardAnalytics(tenantId, branchId, startDate, endDate);
            
            return ResponseEntity.ok(reports);
            
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(MapUtil.mapOf("error", e.getMessage()));
        }
    }

    /**
     * User Authentication for Mobile
     */
    @Operation(summary = "Mobile user authentication")
    @PostMapping("/auth")
    public ResponseEntity<Map<String, Object>> mobileAuth(@RequestBody MobileAuthDTO authDTO) {
        try {
            // Authenticate user
            LoginResponseDTO user = authService.authenticate(authDTO.getUsername(), authDTO.getPassword());
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("user", user);
            response.put("token", user.getToken());
            response.put("message", "Authentication successful");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(MapUtil.mapOf(
                "success", false,
                "error", "Authentication failed"
            ));
        }
    }

    /**
     * Synchronize Data
     */
    @Operation(summary = "Synchronize mobile data")
    @PostMapping("/sync")
    public ResponseEntity<Map<String, Object>> syncData(@RequestBody MobileSyncRequest syncRequest) {
        try {
            Map<String, Object> syncData = new HashMap<>();
            
            // Sync sales data
            if (syncRequest.getSales() != null) {
                for (int i = 0; i < syncRequest.getSales().size(); i++) {
                    // Process offline sales
                }
            }
            
            // Get latest data
            syncData.put("lastSync", LocalDateTime.now());
            syncData.put("syncStatus", "completed");
            
            return ResponseEntity.ok(syncData);
            
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(MapUtil.mapOf("error", e.getMessage()));
        }
    }

    // Helper methods
    private Map<String, Object> getTodaySummary(Long tenantId, Long branchId, LocalDate date) {
        Map<String, Object> summary = new HashMap<>();
        
        // Get today's sales summary
        Map<String, Object> analytics = analyticsService.getSalesAnalytics(tenantId, branchId, date, date);
        summary.putAll(analytics);
        
        return summary;
    }

    private Map<String, Object> getQuickStats(Long tenantId, Long branchId) {
        Map<String, Object> stats = new HashMap<>();
        
        // Quick statistics for mobile
        stats.put("activePumps", pumpService.getAllPumpStatuses().size());
        stats.put("onlinePumps", pumpService.getAllPumpStatuses().values().stream()
            .map(status -> !"IDLE".equals(status.getStatus()))
            .count());
        
        return stats;
    }

    private List<Map<String, Object>> getRecentActivities(Long tenantId, Long branchId) {
        List<Map<String, Object>> activities = new ArrayList<>();
        
        // Get recent sales and activities
        // Implementation would fetch recent transactions
        
        return activities;
    }

    private List<Map<String, Object>> getStockAlerts(Long tenantId, Long branchId) {
        List<Map<String, Object>> alerts = new ArrayList<>();
        
        // Get stock alerts
        // Implementation would check stock levels
        
        return alerts;
    }

    private String getStockStatus(Double current, Double capacity) {
        double percentage = (current / capacity) * 100;
        if (percentage < 20) return "CRITICAL";
        if (percentage < 40) return "LOW";
        if (percentage < 80) return "NORMAL";
        return "HIGH";
    }

    private FuelSaleDTO convertToFuelSaleDTO(MobileFuelSaleDTO mobileDTO) {
        FuelSaleDTO dto = new FuelSaleDTO();
        dto.setDispenserId(mobileDTO.getDispenserId());
        dto.setFuelTypeId(mobileDTO.getFuelTypeId());
        dto.setQuantity(mobileDTO.getQuantity());
        dto.setPricePerLiter(mobileDTO.getPricePerLiter());
        dto.setPaymentMethod(mobileDTO.getPaymentMethod());
        dto.setStaffId(mobileDTO.getStaffId());
        return dto;
    }

    private ProductSaleDTO convertToProductSaleDTO(MobileProductSaleDTO mobileDTO) {
        ProductSaleDTO dto = new ProductSaleDTO();
        dto.setProductId(mobileDTO.getProductId());
        dto.setQuantity(mobileDTO.getQuantity());
        dto.setUnitPrice(mobileDTO.getUnitPrice());
        dto.setPaymentMethod(mobileDTO.getPaymentMethod());
        dto.setStaffId(mobileDTO.getStaffId());
        return dto;
    }
}
