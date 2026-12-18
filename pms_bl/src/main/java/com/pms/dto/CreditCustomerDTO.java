package com.pms.dto;

import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class CreditCustomerDTO {

    private Long id;

    private Long tenantId;
    private Long branchId;

    private String customerCode;
    private String customerName;

    private String mobile;
    private String email;
    private String address;

    private BigDecimal creditLimit;
    private BigDecimal openingBalance;
    private BigDecimal currentBalance;

    private Integer creditDays;

    private String status;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}