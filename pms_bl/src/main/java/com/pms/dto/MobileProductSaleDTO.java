package com.pms.dto;

import java.math.BigDecimal;
import lombok.Data;

@Data
public class MobileProductSaleDTO {

    private Long productId;
    private BigDecimal quantity;
    private BigDecimal unitPrice;
    private String paymentMethod;
    private Long staffId;
}
