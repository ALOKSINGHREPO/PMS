package com.pms.entity;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.Table;


@Entity
@Table(name = "fuel_sales")
public class FuelSaleEntity {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	// -------------------- Relationships --------------------
	@ManyToOne
	@JoinColumn(name = "tenant_id", nullable = false)
	private TenantDetailsEntity tenant;

	@ManyToOne
	@JoinColumn(name = "branch_id", nullable = false)
	private BranchDetailsEntity branch;

	@ManyToOne
	@JoinColumn(name = "dispenser_id", nullable = false)
	private FuelDispenserEntity dispenser;

	@ManyToOne
	@JoinColumn(name = "nozzle_id")
	private NozzleEntity nozzle;

	@ManyToOne
	@JoinColumn(name = "staff_id", nullable = false)
	private StaffDetailsEntity staff;

	@ManyToOne
	@JoinColumn(name = "fuel_type_id", nullable = false)
	private FuelTypeEntity fuelType;

	// -------------------- Sale Details --------------------
	@Column(name = "sale_date", nullable = false)
	private LocalDateTime saleDate;

	@Column(name = "quantity", nullable = false, precision = 10, scale = 2)
	private BigDecimal quantity;

	@Column(name = "price_per_liter", nullable = false, precision = 10, scale = 2)
	private BigDecimal pricePerLiter;

	@Column(name = "total_amount", nullable = false, precision = 12, scale = 2, insertable = false, updatable = false)
	private BigDecimal totalAmount; // Computed column in DB

	@Column(name = "opening_stock", nullable = false, precision = 10, scale = 2)
	private BigDecimal openingStock;

	@Column(name = "closing_stock", nullable = false, precision = 10, scale = 2)
	private BigDecimal closingStock;

	@Column(name = "payment_method", length = 20)
	private String paymentMethod;

	@Column(name = "created_at", nullable = false)
	private LocalDateTime createdAt;

	@Column(name = "updated_at", nullable = false)
	private LocalDateTime updatedAt;

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public TenantDetailsEntity getTenant() {
		return tenant;
	}

	public void setTenant(TenantDetailsEntity tenant) {
		this.tenant = tenant;
	}

	public BranchDetailsEntity getBranch() {
		return branch;
	}

	public void setBranch(BranchDetailsEntity branch) {
		this.branch = branch;
	}

	public NozzleEntity getNozzle() {
		return nozzle;
	}

	public void setNozzle(NozzleEntity nozzle) {
		this.nozzle = nozzle;
	}

	public FuelDispenserEntity getDispenser() {
		return dispenser;
	}

	public void setDispenser(FuelDispenserEntity dispenser) {
		this.dispenser = dispenser;
	}

	public StaffDetailsEntity getStaff() {
		return staff;
	}

	public void setStaff(StaffDetailsEntity staff) {
		this.staff = staff;
	}

	public FuelTypeEntity getFuelType() {
		return fuelType;
	}

	public void setFuelType(FuelTypeEntity fuelType) {
		this.fuelType = fuelType;
	}

	public LocalDateTime getSaleDate() {
		return saleDate;
	}

	public void setSaleDate(LocalDateTime saleDate) {
		this.saleDate = saleDate;
	}

	public BigDecimal getQuantity() {
		return quantity;
	}

	public void setQuantity(BigDecimal quantity) {
		this.quantity = quantity;
	}

	public BigDecimal getPricePerLiter() {
		return pricePerLiter;
	}

	public void setPricePerLiter(BigDecimal pricePerLiter) {
		this.pricePerLiter = pricePerLiter;
	}

	public BigDecimal getTotalAmount() {
		return totalAmount;
	}

	public void setTotalAmount(BigDecimal totalAmount) {
		this.totalAmount = totalAmount;
	}

	public BigDecimal getOpeningStock() {
		return openingStock;
	}

	public void setOpeningStock(BigDecimal openingStock) {
		this.openingStock = openingStock;
	}

	public BigDecimal getClosingStock() {
		return closingStock;
	}

	public void setClosingStock(BigDecimal closingStock) {
		this.closingStock = closingStock;
	}

	public String getPaymentMethod() {
		return paymentMethod;
	}

	public void setPaymentMethod(String paymentMethod) {
		this.paymentMethod = paymentMethod;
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
