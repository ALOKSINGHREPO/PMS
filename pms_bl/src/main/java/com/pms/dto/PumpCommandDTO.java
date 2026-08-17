package com.pms.dto;

import lombok.Data;

@Data
public class PumpCommandDTO {

    private Long dispenserId;
    private String command;
    private Double amount;
    private String paymentType;
}
