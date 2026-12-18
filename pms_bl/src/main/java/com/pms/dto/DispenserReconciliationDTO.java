package com.pms.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class DispenserReconciliationDTO {

    private Long id;

    private Long tenantId;
    private Long branchId;

    // Dispenser
    private Long dispenserId;
    private String dispenserName;

    // Nozzle
    private Long nozzleId;
    private String nozzleName;
    private String nozzleNumber;

    // Fuel
    private Long fuelTypeId;
    private String fuelType;

    // Tank
    private Long tankId;
    private String tankName;
    private String tankNumber;
    private BigDecimal tankCapacity;

    // Reconciliation
    private LocalDate reconciliationDate;

    private BigDecimal openingMeter;
    private BigDecimal closingMeter;
    private BigDecimal dispenserLitres;

    private BigDecimal expectedSalesAmount;

    private BigDecimal cashCollected;
    private BigDecimal upiCollected;
    private BigDecimal cardCollected;
    private BigDecimal creditCollected;

    private BigDecimal totalCollected;
    private BigDecimal differenceAmount;

    private String status;
    private String notes;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}