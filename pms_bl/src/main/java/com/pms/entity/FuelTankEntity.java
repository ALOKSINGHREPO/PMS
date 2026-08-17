package com.pms.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.Table;

@Entity
@Table(name = "fuel_tank")
public class FuelTankEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long tenantId;
    private Long branchId;

    @ManyToOne
    @JoinColumn(name = "fuel_type_id")
    private FuelTypeEntity fuelType;

    private String tankName;
    private Double capacity;
    private BigDecimal currentLevel = new BigDecimal("0.00");

    @javax.persistence.Column(name = "minimum_level")
    private BigDecimal minimumLevel = new BigDecimal("0.00");
    private Boolean isActive = true;

    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt = LocalDateTime.now();
	public Long getId() {
		return id;
	}
	public void setId(Long id) {
		this.id = id;
	}
	public Long getTenantId() {
		return tenantId;
	}
	public void setTenantId(Long tenantId) {
		this.tenantId = tenantId;
	}
	public Long getBranchId() {
		return branchId;
	}
	public void setBranchId(Long branchId) {
		this.branchId = branchId;
	}
	public FuelTypeEntity getFuelType() {
		return fuelType;
	}
	public void setFuelType(FuelTypeEntity fuelType) {
		this.fuelType = fuelType;
	}
	public String getTankName() {
		return tankName;
	}
	public void setTankName(String tankName) {
		this.tankName = tankName;
	}
	public Double getCapacity() {
		return capacity;
	}
	public void setCapacity(Double capacity) {
		this.capacity = capacity;
	}
	public BigDecimal getCurrentLevel() {
		return currentLevel;
	}
	public void setCurrentLevel(BigDecimal currentLevel) {
		this.currentLevel = currentLevel;
	}
	public BigDecimal getMinimumLevel() {
		return minimumLevel;
	}
	public void setMinimumLevel(BigDecimal minimumLevel) {
		this.minimumLevel = minimumLevel;
	}
	public Boolean getIsActive() {
		return isActive;
	}
	public void setIsActive(Boolean isActive) {
		this.isActive = isActive;
	}
	public LocalDateTime getCreatedAt() {
		return createdAt;
	}
	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}
	public LocalDateTime getUpdatedAt() {
		return updatedAt;
	}
	public void setUpdatedAt(LocalDateTime updatedAt) {
		this.updatedAt = updatedAt;
	}

	public String getName() {
		return tankName;
	}

	public void setName(String name) {
		this.tankName = name;
	}

	public Double getCurrentStock() {
		return currentLevel != null ? currentLevel.doubleValue() : 0.0;
	}

	public void setCurrentStock(Double currentStock) {
		this.currentLevel = currentStock != null ? BigDecimal.valueOf(currentStock) : BigDecimal.ZERO;
	}

    
}
