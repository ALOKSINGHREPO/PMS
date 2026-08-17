package com.pms.service;

import com.pms.dto.CreditCustomerDTO;
import java.util.List;

public interface CreditCustomerService {
    
    CreditCustomerDTO createCustomer(CreditCustomerDTO customerDTO);
    
    CreditCustomerDTO updateCustomer(Long id, CreditCustomerDTO customerDTO);
    
    CreditCustomerDTO getById(Long id);
    
    CreditCustomerDTO getByCustomerCode(String customerCode);
    
    List<CreditCustomerDTO> getByBranch(Long branchId);
    
    List<CreditCustomerDTO> getAll();
    
    void deleteCustomer(Long id);
    
    CreditCustomerDTO updateOutstandingBalance(Long id, java.math.BigDecimal amount);
}
