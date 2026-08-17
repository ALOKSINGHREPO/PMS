package com.pms.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

import com.pms.entity.BranchDetailsEntity;
import com.pms.entity.FuelTypeEntity;

import lombok.Data;

@Data
public class FuelPriceHistoryDTO {

    private Long id;

    private Long tenantId;
    
    private BranchDetailsEntity branch;

    private FuelTypeEntity fuelType;

    private Double price;
    private LocalDate effectiveDate;

    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();
}
