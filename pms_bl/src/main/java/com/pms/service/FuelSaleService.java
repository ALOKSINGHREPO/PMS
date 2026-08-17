package com.pms.service;

import java.util.List;

import com.pms.dto.FuelSaleDTO;

public interface FuelSaleService {

    /**
     * Record a new fuel sale and update tank level
     * @param saleDTO Fuel sale data
     * @return saved FuelSaleDTO
     */
    FuelSaleDTO recordSale(FuelSaleDTO saleDTO);

    /**
     * Get all fuel sales for a specific branch
     * @param branchId Branch ID
     * @return list of FuelSaleDTO
     */
    List<FuelSaleDTO> getSalesByBranch(Long branchId);

    /**
     * Get all fuel sales for a specific staff
     * @param staffId Staff ID
     * @return list of FuelSaleDTO
     */
    List<FuelSaleDTO> getSalesByStaff(Long staffId);

    /**
     * Get all fuel sales for a specific dispenser
     * @param dispenserId Dispenser ID
     * @return list of FuelSaleDTO
     */
    List<FuelSaleDTO> getSalesByDispenser(Long dispenserId);

    /**
     * Get fuel sales within a date range
     * @param branchId Branch ID
     * @param fromDate start date-time
     * @param toDate end date-time
     * @return list of FuelSaleDTO
     */
    List<FuelSaleDTO> getSalesByDateRange(Long branchId, 
                                          java.time.LocalDateTime fromDate, 
                                          java.time.LocalDateTime toDate);

	List<FuelSaleDTO> getSalesByTenant(Long tenantId);
}
