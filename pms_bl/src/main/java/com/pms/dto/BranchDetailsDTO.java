package com.pms.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BranchDetailsDTO {
    private Long id;

    private Long tenantId;       // Reference to TenantDetailsEntity
    private String tenantName;   // Optional, if you want to show tenant display name

    private String branchName;
    private String branchCode;

    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String pincode;
    private String country;

    private String branchManager;
    private String contactEmail;
    private String contactPhone;

    private Integer numberOfPumps;
    private Integer numberOfNozzles;
    private Integer numberOfTanks;

    private String openingHours;
    private String timezone;
    private String currencyCode;
    private Boolean enableDiscounts;
    private String logoUrl;
}
