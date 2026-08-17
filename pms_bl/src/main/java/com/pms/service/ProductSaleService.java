package com.pms.service;

import java.time.LocalDateTime;
import java.util.List;

import com.pms.dto.ProductSaleDTO;

public interface ProductSaleService {

	ProductSaleDTO recordSale(ProductSaleDTO sale);

    List<ProductSaleDTO> getSalesByBranch(Long tenantId, Long branchId);

    List<ProductSaleDTO> getSalesReport(Long tenantId, Long branchId,
                              LocalDateTime start,
                              LocalDateTime end);
    
    ProductSaleDTO findSaleById(Long saleId);
    
    byte[] getReceipt(Long saleId);
}
