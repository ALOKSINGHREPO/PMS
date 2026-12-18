package com.pms.entity;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import javax.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "daily_reading")
@Data
@NoArgsConstructor
@AllArgsConstructor

public class DailyReadingEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long tenantId;
    private Long branchId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dispenser_tank_mapping_id", nullable = false)
    private DispenserTankMappingEntity dispenserTankMapping;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "dispenser_id", nullable = false)
    private FuelDispenserEntity dispenser;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "tank_id", nullable = false)
    private FuelTankEntity tank;

    @Column(name = "reading_date")
    private LocalDate readingDate;

    @Column(name = "opening_reading")
    private BigDecimal openingReading = BigDecimal.ZERO;

    @Column(name = "closing_reading")
    private BigDecimal closingReading;

    /** Litres recorded by the dispenser during this staff shift. */
    private BigDecimal totalSales = BigDecimal.ZERO;

    /** Expected monetary value of the meter movement; payment is reconciled separately. */
    @Column(name = "expected_sales_amount", precision = 19, scale = 4)
    private BigDecimal expectedSalesAmount = BigDecimal.ZERO;

    /** Physical tank level captured during the opening/closing tank check. */
    @Column(name = "physical_tank_reading", precision = 19, scale = 4)
    private BigDecimal physicalTankReading;

    /** Book stock at the moment of the physical tank check. */
    @Column(name = "book_tank_stock", precision = 19, scale = 4)
    private BigDecimal bookTankStock;

    /** Physical tank reading minus book stock. Not a sale. */
    @Column(name = "tank_variance", precision = 19, scale = 4)
    private BigDecimal tankVariance = BigDecimal.ZERO;

    /** Prevents the same closed shift from deducting tank stock more than once. */
    @Column(name = "stock_movement_posted", nullable = false)
    private Boolean stockMovementPosted = false;

    @Column(name = "staff_id")
    private Long staffId;

    private String shift;

    private String notes;

    private String status;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at")
    private LocalDateTime updatedAt = LocalDateTime.now();

    @PreUpdate
    public void preUpdate() {
        updatedAt = LocalDateTime.now();
        // Calculate total sales when closing reading is set
        if (closingReading != null && openingReading != null) {
            totalSales = closingReading.subtract(openingReading);
        }
    }
}
