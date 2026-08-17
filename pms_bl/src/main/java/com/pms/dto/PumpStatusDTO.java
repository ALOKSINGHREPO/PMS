package com.pms.dto;

import java.util.Date;
import lombok.Data;

@Data
public class PumpStatusDTO {

    private Long dispenserId;
    private String status;
    private Double amountRequested;
    private Double amountDelivered;
    private Date startTime;
    private Date endTime;
    private String paymentType;
    private String message;
}
