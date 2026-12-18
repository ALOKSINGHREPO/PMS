package com.pms.entity;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "nozzle")
@Data
@NoArgsConstructor
@AllArgsConstructor

public class NozzleEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long tenantId;
    private Long branchId;

    private String nozzleNumber;
    private String nozzleName;

    @Column(name = "dispenser_id")
    private Long dispenserId;

    @Column(name = "tank_id")
    private Long tankId;

    @Column(name = "assigned_staff_id")
    private Long assignedStaffId;

    @Column(name = "fuel_type")
    private String fuelType;

    private String status;

    private Double flowRate;
    private String calibrationDate;
    private String lastServiceDate;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}
