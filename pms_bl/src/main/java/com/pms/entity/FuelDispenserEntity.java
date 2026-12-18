package com.pms.entity;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;
import lombok.AllArgsConstructor;

import javax.persistence.*;

import com.fasterxml.jackson.annotation.JsonManagedReference;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;


@Entity
@Table(name = "fuel_dispenser")
@Data
@NoArgsConstructor
@AllArgsConstructor

public class FuelDispenserEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long tenantId;
    private Long branchId;

    @Column(name = "dispenser_code")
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

    @OneToMany(mappedBy = "dispenser", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @JsonManagedReference
    @ToString.Exclude
    private List<DispenserTankMappingEntity> dispenserTankMappings;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() {
        updatedAt = LocalDateTime.now();
    }


}