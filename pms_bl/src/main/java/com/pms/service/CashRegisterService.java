package com.pms.service;

import com.pms.dto.CashRegisterDTO;
import java.time.LocalDate;
import java.util.List;

public interface CashRegisterService {
    
    CashRegisterDTO openRegister(CashRegisterDTO registerDTO);
    
    CashRegisterDTO updateRegister(Long id, CashRegisterDTO registerDTO);
    
    CashRegisterDTO closeRegister(Long id, CashRegisterDTO registerDTO);
    
    CashRegisterDTO getById(Long id);
    
    List<CashRegisterDTO> getByBranch(Long branchId);
    
    List<CashRegisterDTO> getByDateRange(Long branchId, LocalDate startDate, LocalDate endDate);
    
    CashRegisterDTO getTodayRegister(Long branchId, Long staffId);
    
    List<CashRegisterDTO> getAll();
    
    void deleteRegister(Long id);
}
