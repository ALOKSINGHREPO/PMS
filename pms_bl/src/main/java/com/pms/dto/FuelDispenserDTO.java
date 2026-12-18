package com.pms.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import lombok.Data;

@Data
public class FuelDispenserDTO {

    private Long id;

    private Long tenantId;
    private Long branchId;

    private String dispenserCode;

    private String name;

    private String status;

    private String location;

    // Operational fields
    private String serialNumber;
    private String manufacturer;
    private String model;
    private LocalDate installationDate;
    private LocalDate lastCalibrationDate;
    private LocalDate nextCalibrationDueDate;
    private BigDecimal flowRate;
    private BigDecimal maxDispensePerTransaction;
    private BigDecimal totalDispensed;
    private BigDecimal currentReading;

    // Hardware integration fields
    private String ipAddress;
    private String hardwareStatus;

    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime updatedAt = LocalDateTime.now();

    public void preUpdate() {
        updatedAt = LocalDateTime.now();
    }


}
