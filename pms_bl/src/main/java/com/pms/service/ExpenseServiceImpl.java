package com.pms.service;

import com.pms.dto.ExpenseDTO;
import com.pms.entity.ExpenseEntity;
import com.pms.repository.ExpenseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ExpenseServiceImpl implements ExpenseService {

    @Autowired
    private ExpenseRepository expenseRepository;

    @Override
    @Transactional
    public ExpenseDTO createExpense(ExpenseDTO expenseDTO) {
        ExpenseEntity entity = new ExpenseEntity();
        entity.setTenantId(expenseDTO.getTenantId());
        entity.setBranchId(expenseDTO.getBranchId());
        entity.setExpenseCategory(ExpenseEntity.ExpenseCategory.valueOf(expenseDTO.getExpenseCategory()));
        entity.setExpenseDate(expenseDTO.getExpenseDate());
        entity.setAmount(expenseDTO.getAmount());
        entity.setPaymentMode(ExpenseEntity.PaymentMode.valueOf(expenseDTO.getPaymentMode()));
        entity.setVendorName(expenseDTO.getVendorName());
        entity.setInvoiceNumber(expenseDTO.getInvoiceNumber());
        entity.setDescription(expenseDTO.getDescription());
        entity.setCreatedBy(expenseDTO.getCreatedBy());
        entity.setStatus(ExpenseEntity.ExpenseStatus.PENDING);
        entity.setCreatedAt(LocalDateTime.now());
        
        ExpenseEntity saved = expenseRepository.save(entity);
        return toDTO(saved);
    }

    @Override
    @Transactional
    public ExpenseDTO updateExpense(Long id, ExpenseDTO expenseDTO) {
        ExpenseEntity entity = expenseRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Expense not found"));
        
        entity.setExpenseCategory(ExpenseEntity.ExpenseCategory.valueOf(expenseDTO.getExpenseCategory()));
        entity.setExpenseDate(expenseDTO.getExpenseDate());
        entity.setAmount(expenseDTO.getAmount());
        entity.setPaymentMode(ExpenseEntity.PaymentMode.valueOf(expenseDTO.getPaymentMode()));
        entity.setVendorName(expenseDTO.getVendorName());
        entity.setInvoiceNumber(expenseDTO.getInvoiceNumber());
        entity.setDescription(expenseDTO.getDescription());
        
        ExpenseEntity saved = expenseRepository.save(entity);
        return toDTO(saved);
    }

    @Override
    @Transactional
    public ExpenseDTO approveExpense(Long id, Long approvedBy) {
        ExpenseEntity entity = expenseRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Expense not found"));
        
        entity.setApprovedBy(approvedBy);
        entity.setStatus(ExpenseEntity.ExpenseStatus.APPROVED);
        
        ExpenseEntity saved = expenseRepository.save(entity);
        return toDTO(saved);
    }

    @Override
    @Transactional
    public ExpenseDTO rejectExpense(Long id, Long approvedBy) {
        ExpenseEntity entity = expenseRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Expense not found"));
        
        entity.setApprovedBy(approvedBy);
        entity.setStatus(ExpenseEntity.ExpenseStatus.REJECTED);
        
        ExpenseEntity saved = expenseRepository.save(entity);
        return toDTO(saved);
    }

    @Override
    @Transactional
    public ExpenseDTO markAsPaid(Long id) {
        ExpenseEntity entity = expenseRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Expense not found"));
        
        entity.setStatus(ExpenseEntity.ExpenseStatus.PAID);
        
        ExpenseEntity saved = expenseRepository.save(entity);
        return toDTO(saved);
    }

    @Override
    public ExpenseDTO getById(Long id) {
        ExpenseEntity entity = expenseRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Expense not found"));
        return toDTO(entity);
    }

    @Override
    public List<ExpenseDTO> getByBranch(Long branchId) {
        return expenseRepository.findByBranchId(branchId)
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    public List<ExpenseDTO> getByTenant(Long tenantId) {
        return expenseRepository.findByTenantId(tenantId)
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    public List<ExpenseDTO> getByDateRange(Long branchId, LocalDate startDate, LocalDate endDate) {
        return expenseRepository.findByBranchIdAndExpenseDateBetween(branchId, startDate, endDate)
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    public List<ExpenseDTO> getByStatus(String status) {
        return expenseRepository.findByStatus(ExpenseEntity.ExpenseStatus.valueOf(status))
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    public List<ExpenseDTO> getAll() {
        return expenseRepository.findAll()
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteExpense(Long id) {
        expenseRepository.deleteById(id);
    }

    private ExpenseDTO toDTO(ExpenseEntity entity) {
        ExpenseDTO dto = new ExpenseDTO();
        dto.setId(entity.getId());
        dto.setTenantId(entity.getTenantId());
        dto.setBranchId(entity.getBranchId());
        dto.setExpenseCategory(entity.getExpenseCategory().toString());
        dto.setExpenseDate(entity.getExpenseDate());
        dto.setAmount(entity.getAmount());
        dto.setPaymentMode(entity.getPaymentMode().toString());
        dto.setVendorName(entity.getVendorName());
        dto.setInvoiceNumber(entity.getInvoiceNumber());
        dto.setDescription(entity.getDescription());
        dto.setApprovedBy(entity.getApprovedBy());
        dto.setStatus(entity.getStatus().toString());
        dto.setCreatedBy(entity.getCreatedBy());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }
}
