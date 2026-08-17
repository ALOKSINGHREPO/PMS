package com.pms.dto;

import lombok.Data;

@Data
public class PaymentResponseDTO {

    private Boolean success;
    private String transactionId;
    private Double amount;
    private String paymentMethod;
    private String receiptNumber;
    private String gatewayTransactionId;
    private String paymentUrl;
    private String message;
    private String timestamp;
}
