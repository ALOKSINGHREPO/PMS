package com.pms.repository;

import com.pms.entity.ExpenseEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ExpenseRepository extends JpaRepository<ExpenseEntity, Long> {
    
    List<ExpenseEntity> findByBranchId(Long branchId);
    
    List<ExpenseEntity> findByTenantId(Long tenantId);
    
    List<ExpenseEntity> findByStatus(ExpenseEntity.ExpenseStatus status);
    
    List<ExpenseEntity> findByExpenseCategory(ExpenseEntity.ExpenseCategory category);
    
    List<ExpenseEntity> findByBranchIdAndExpenseDateBetween(
        Long branchId, LocalDate startDate, LocalDate endDate);
    
    List<ExpenseEntity> findByCreatedBy(Long createdBy);
}
