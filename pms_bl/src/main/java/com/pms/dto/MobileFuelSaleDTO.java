package com.pms.dto;

import java.math.BigDecimal;
import lombok.Data;

@Data
public class MobileFuelSaleDTO {

    private Long dispenserId;
    private Long fuelTypeId;
    private BigDecimal quantity;
    private BigDecimal pricePerLiter;
    private String paymentMethod;
    private Long staffId;
    private boolean printReceipt;
}
