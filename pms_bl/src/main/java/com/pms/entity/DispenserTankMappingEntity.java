package com.pms.entity;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.ToString;
import lombok.AllArgsConstructor;

import javax.persistence.*;
import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonBackReference;

@Entity
@Table(name = "dispenser_tank_mapping")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class DispenserTankMappingEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "tenant_id", nullable = false)
    private Long tenantId;

    @Column(name = "branch_id", nullable = false)
    private Long branchId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dispenser_id", nullable = false)
    @JsonBackReference
    @ToString.Exclude
    private FuelDispenserEntity dispenser;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tank_id", nullable = false)
    @ToString.Exclude
    private FuelTankEntity tank;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "nozzle_id", nullable = false)
    @ToString.Exclude
    private NozzleEntity nozzle;

    @Column(name = "fuel_type")
    private String fuelType;

    private String status;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    /**
     * Backward-compatible derived value. The persisted source of truth is nozzle.id.
     */
    @Transient
    public String getNozzleNumber() {
        return nozzle != null ? nozzle.getNozzleNumber() : null;
    }

    @PreUpdate
    public void preUpdate() {
        updatedAt = LocalDateTime.now();
    }
}