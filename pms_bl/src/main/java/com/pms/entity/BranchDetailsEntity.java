package com.pms.entity;

import java.util.ArrayList;
import java.util.List;
import javax.persistence.CascadeType;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.OneToMany;
import javax.persistence.Table;

import com.fasterxml.jackson.annotation.JsonIgnore;
import lombok.Data;

@Data
@Entity
@Table(name = "branch_details")
public class BranchDetailsEntity {
    
	@Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

	@Column(name = "tenant_id")
	private Long tenantId;

	@ManyToOne
	@JoinColumn(name = "tenant_id", insertable = false, updatable = false)
	private TenantDetailsEntity tenant;
    
	private String branchName;
    private String branchCode;
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String pincode;
    private String country = "India";

    private String branchManager;
    private String contactEmail;
    private String contactPhone;

    private Integer numberOfPumps = 0;
    private Integer numberOfNozzles = 0;
    private Integer numberOfTanks = 0;
    private String openingHours = "06:00-22:00";
    private String timezone = "Asia/Kolkata";
    private String currencyCode = "INR";
    private Boolean enableDiscounts = true;
    private String logoUrl;

    @JsonIgnore
    @OneToMany(mappedBy = "branch", cascade = CascadeType.ALL)
    private List<UserMasterEntity> users = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "branch", cascade = CascadeType.ALL)
    private List<TeamMasterEntity> teams = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "branch", cascade = CascadeType.ALL)
    private List<PositionMasterEntity> positions = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "branch", cascade = CascadeType.ALL)
    private List<FuelPriceHistoryEntity> priceHistories = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "branch", cascade = CascadeType.ALL)
    private List<FuelSaleEntity> sales = new ArrayList<>();
}
