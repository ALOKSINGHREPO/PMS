package com.pms.service;

import com.pms.dto.CreditTransactionDTO;
import com.pms.entity.CreditTransactionEntity;
import com.pms.repository.CreditTransactionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CreditTransactionServiceImpl implements CreditTransactionService {

    @Autowired
    private CreditTransactionRepository creditTransactionRepository;

    @Autowired
    private CreditCustomerService creditCustomerService;

    @Override
    @Transactional
    public CreditTransactionDTO recordSale(CreditTransactionDTO transactionDTO) {
        return recordTransaction(transactionDTO, CreditTransactionEntity.TransactionType.SALE);
    }

    @Override
    @Transactional
    public CreditTransactionDTO recordPayment(CreditTransactionDTO transactionDTO) {
        return recordTransaction(transactionDTO, CreditTransactionEntity.TransactionType.PAYMENT);
    }

    @Override
    @Transactional
    public CreditTransactionDTO recordAdjustment(CreditTransactionDTO transactionDTO) {
        return recordTransaction(transactionDTO, CreditTransactionEntity.TransactionType.ADJUSTMENT);
    }

    private CreditTransactionDTO recordTransaction(CreditTransactionDTO transactionDTO, CreditTransactionEntity.TransactionType type) {
        CreditTransactionEntity entity = new CreditTransactionEntity();
        entity.setTenantId(transactionDTO.getTenantId());
        entity.setBranchId(transactionDTO.getBranchId());
        entity.setCustomerId(transactionDTO.getCustomerId());
        entity.setTransactionType(type);
        entity.setTransactionDate(transactionDTO.getTransactionDate());
        entity.setAmount(transactionDTO.getAmount());
        entity.setBalanceBefore(transactionDTO.getBalanceBefore());
        entity.setBalanceAfter(transactionDTO.getBalanceAfter());
        if (transactionDTO.getPaymentMode() != null) {
            entity.setPaymentMode(CreditTransactionEntity.PaymentMode.valueOf(transactionDTO.getPaymentMode()));
        }
        entity.setReferenceNumber(transactionDTO.getReferenceNumber());
        entity.setRemarks(transactionDTO.getRemarks());
        entity.setCreatedBy(transactionDTO.getCreatedBy());
        entity.setCreatedAt(LocalDateTime.now());
        
        CreditTransactionEntity saved = creditTransactionRepository.save(entity);
        
        // Update customer outstanding balance
        if (type == CreditTransactionEntity.TransactionType.SALE) {
            creditCustomerService.updateOutstandingBalance(transactionDTO.getCustomerId(), transactionDTO.getAmount());
        } else if (type == CreditTransactionEntity.TransactionType.PAYMENT) {
            creditCustomerService.updateOutstandingBalance(transactionDTO.getCustomerId(), transactionDTO.getAmount().negate());
        }
        
        return toDTO(saved);
    }

    @Override
    public CreditTransactionDTO getById(Long id) {
        CreditTransactionEntity entity = creditTransactionRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Credit Transaction not found"));
        return toDTO(entity);
    }

    @Override
    public List<CreditTransactionDTO> getByCustomer(Long customerId) {
        return creditTransactionRepository.findByCustomerId(customerId)
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    public List<CreditTransactionDTO> getByDateRange(Long customerId, LocalDateTime startDate, LocalDateTime endDate) {
        return creditTransactionRepository.findByCustomerIdAndTransactionDateBetween(customerId, startDate, endDate)
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    public List<CreditTransactionDTO> getAll() {
        return creditTransactionRepository.findAll()
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteTransaction(Long id) {
        creditTransactionRepository.deleteById(id);
    }

    private CreditTransactionDTO toDTO(CreditTransactionEntity entity) {
        CreditTransactionDTO dto = new CreditTransactionDTO();
        dto.setId(entity.getId());
        dto.setTenantId(entity.getTenantId());
        dto.setBranchId(entity.getBranchId());
        dto.setCustomerId(entity.getCustomerId());
        dto.setTransactionType(entity.getTransactionType().toString());
        dto.setTransactionDate(entity.getTransactionDate());
        dto.setAmount(entity.getAmount());
        dto.setBalanceBefore(entity.getBalanceBefore());
        dto.setBalanceAfter(entity.getBalanceAfter());
        if (entity.getPaymentMode() != null) {
            dto.setPaymentMode(entity.getPaymentMode().toString());
        }
        dto.setReferenceNumber(entity.getReferenceNumber());
        dto.setRemarks(entity.getRemarks());
        dto.setCreatedBy(entity.getCreatedBy());
        dto.setCreatedAt(entity.getCreatedAt());
        return dto;
    }
}
