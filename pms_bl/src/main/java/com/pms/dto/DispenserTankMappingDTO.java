package com.pms.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DispenserTankMappingDTO {
    private Long id;
    private Long tenantId;
    private Long branchId;
    private Long dispenserId;
    private String dispenserName;
    private Long tankId;
    private Long nozzleId;
    private String nozzleName;
    private String nozzleNumber;
    private String fuelType;
    private String status;
    private String tankName;
    private String tankNumber;
    private Double tankCapacity;
    private String location;
    
}