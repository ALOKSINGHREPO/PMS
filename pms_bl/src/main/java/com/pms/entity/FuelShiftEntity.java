package com.pms.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import javax.persistence.*;

@Entity
@Table(
    name = "fuel_shift",
    indexes = {
        @Index(
            name = "idx_fuel_shift_staff",
            columnList = "tenant_id,branch_id,staff_id"
        ),
        @Index(
            name = "idx_fuel_shift_nozzle",
            columnList = "tenant_id,branch_id,nozzle_id"
        ),
        @Index(
            name = "idx_fuel_shift_status",
            columnList = "tenant_id,branch_id,status"
        )
    }
)
public class FuelShiftEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "tenant_id", nullable = false)
    private Long tenantId;

    @Column(name = "branch_id", nullable = false)
    private Long branchId;

    @Column(name = "staff_id", nullable = false)
    private Long staffId;

    @Column(name = "dispenser_id", nullable = false)
    private Long dispenserId;

    @Column(name = "nozzle_id", nullable = false)
    private Long nozzleId;

    @Column(name = "tank_id")
    private Long tankId;

    @Column(name = "fuel_type_id")
    private Long fuelTypeId;

    @Column(
        name = "shift_number",
        nullable = false,
        length = 50
    )
    private String shiftNumber;

    @Column(
        name = "opening_meter",
        nullable = false,
        precision = 15,
        scale = 3
    )
    private BigDecimal openingMeter;

    @Column(
        name = "closing_meter",
        precision = 15,
        scale = 3
    )
    private BigDecimal closingMeter;

    @Column(
        name = "litres_sold",
        precision = 15,
        scale = 3
    )
    private BigDecimal litresSold;

    @Column(
        name = "status",
        nullable = false,
        length = 20
    )
    private String status;

    @Column(
        name = "started_at",
        nullable = false
    )
    private LocalDateTime startedAt;

    @Column(name = "closed_at")
    private LocalDateTime closedAt;

    @Column(name = "notes", length = 500)
    private String notes;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();

        createdAt = now;
        updatedAt = now;

        if (status == null) {
            status = "OPEN";
        }

        if (startedAt == null) {
            startedAt = now;
        }
    }

    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }

    // Getters and Setters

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

    public Long getStaffId() {
        return staffId;
    }

    public void setStaffId(Long staffId) {
        this.staffId = staffId;
    }

    public Long getDispenserId() {
        return dispenserId;
    }

    public void setDispenserId(Long dispenserId) {
        this.dispenserId = dispenserId;
    }

    public Long getNozzleId() {
        return nozzleId;
    }

    public void setNozzleId(Long nozzleId) {
        this.nozzleId = nozzleId;
    }

    public Long getTankId() {
        return tankId;
    }

    public void setTankId(Long tankId) {
        this.tankId = tankId;
    }

    public Long getFuelTypeId() {
        return fuelTypeId;
    }

    public void setFuelTypeId(Long fuelTypeId) {
        this.fuelTypeId = fuelTypeId;
    }

    public String getShiftNumber() {
        return shiftNumber;
    }

    public void setShiftNumber(String shiftNumber) {
        this.shiftNumber = shiftNumber;
    }

    public BigDecimal getOpeningMeter() {
        return openingMeter;
    }

    public void setOpeningMeter(BigDecimal openingMeter) {
        this.openingMeter = openingMeter;
    }

    public BigDecimal getClosingMeter() {
        return closingMeter;
    }

    public void setClosingMeter(BigDecimal closingMeter) {
        this.closingMeter = closingMeter;
    }

    public BigDecimal getLitresSold() {
        return litresSold;
    }

    public void setLitresSold(BigDecimal litresSold) {
        this.litresSold = litresSold;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getStartedAt() {
        return startedAt;
    }

    public void setStartedAt(LocalDateTime startedAt) {
        this.startedAt = startedAt;
    }

    public LocalDateTime getClosedAt() {
        return closedAt;
    }

    public void setClosedAt(LocalDateTime closedAt) {
        this.closedAt = closedAt;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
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
}