package com.pms.dto;

import lombok.Data;

import java.math.BigDecimal;

@Data
public class CreditSaleRequestDTO {

    private Long tenantId;
    private Long branchId;
    private Long customerId;

    private BigDecimal amount;

    private String referenceNo;
    private String remarks;

    private Integer creditDays;
}