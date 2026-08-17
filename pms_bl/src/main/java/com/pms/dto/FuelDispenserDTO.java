package com.pms.dto;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class FuelDispenserDTO {

    private Long id;

    private String name;

    private String fuelType;

    private String status;

    private String location;

    private String manufacturer;

    private Double capacity;
    
    private Long tank_id;
    
    private LocalDateTime createdAt = LocalDateTime.now();

    private LocalDateTime updatedAt = LocalDateTime.now();

    public void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    
}
