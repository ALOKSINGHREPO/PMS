package com.pms.dto;

import lombok.Data;

@Data
public class PaymentRequestDTO {

    private Double amount;
    private String currency;
    private String paymentType;
    private String transactionId;
    private String customerId;
    private String customerEmail;
    private String customerPhone;
}
