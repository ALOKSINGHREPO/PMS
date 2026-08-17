package com.pms.dto;

import java.time.LocalDateTime;

import lombok.Data;

@Data
public class FuelTypeDTO {

	private Long id;

	private String name; // e.g., Petrol, Diesel, CNG

	private String description; // Optional description

	private Boolean isActive = true;

	private LocalDateTime createdAt = LocalDateTime.now();

	private LocalDateTime updatedAt = LocalDateTime.now();

}
