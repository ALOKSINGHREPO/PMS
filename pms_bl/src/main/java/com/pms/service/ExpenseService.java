package com.pms.service;

import com.pms.dto.ExpenseDTO;
import java.time.LocalDate;
import java.util.List;

public interface ExpenseService {
    
    ExpenseDTO createExpense(ExpenseDTO expenseDTO);
    
    ExpenseDTO updateExpense(Long id, ExpenseDTO expenseDTO);
    
    ExpenseDTO approveExpense(Long id, Long approvedBy);
    
    ExpenseDTO rejectExpense(Long id, Long approvedBy);
    
    ExpenseDTO markAsPaid(Long id);
    
    ExpenseDTO getById(Long id);
    
    List<ExpenseDTO> getByBranch(Long branchId);
    
    List<ExpenseDTO> getByTenant(Long tenantId);
    
    List<ExpenseDTO> getByDateRange(Long branchId, LocalDate startDate, LocalDate endDate);
    
    List<ExpenseDTO> getByStatus(String status);
    
    List<ExpenseDTO> getAll();
    
    void deleteExpense(Long id);
}
