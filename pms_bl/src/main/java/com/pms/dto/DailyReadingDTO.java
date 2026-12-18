package com.pms.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DailyReadingDTO {
    private Long id;
    private Long tenantId;
    private Long branchId;
    private Long dispenserTankMappingId;
    private Long dispenserId;
    private String dispenserCode;
    private String dispenserName;
    private String dispenserLocation;
    private Long tankId;
    private String tankName;
    private String tankNumber;
    private String nozzleNumber;
    private String fuelType;
    private LocalDate readingDate;
    private BigDecimal openingReading;
    private BigDecimal closingReading;
    private BigDecimal totalSales;
    private BigDecimal expectedSalesAmount;
    private BigDecimal physicalTankReading;
    private BigDecimal bookTankStock;
    private BigDecimal tankVariance;
    private Boolean stockMovementPosted;
    private Long staffId;
    private String staffName;
    private String shift;
    private String notes;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
