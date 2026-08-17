package com.pms.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TenantDetailsDTO {
    private Long id;

    private String name;
    private String displayName;

    private String businessType;   // Petrol Pump, CNG Station, Mixed, Other

    private String contactPerson;
    private String contactEmail;
    private String contactPhone;
    private String website;

    private String gstNumber;
    private String panNumber;
    private String registrationNumber;

    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String pincode;
    private String country;

    private String subscriptionPlan;   // Free, Basic, Pro, Enterprise
    private LocalDate subscriptionStart;
    private LocalDate subscriptionEnd;

    private Boolean isActive;
    private String currencyCode;
    private String timezone;
    private String logoUrl;

    private String createdAt;
}
