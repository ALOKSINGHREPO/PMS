package com.pms.service;

import com.pms.dto.CreditTransactionDTO;
import java.time.LocalDateTime;
import java.util.List;

public interface CreditTransactionService {
    
    CreditTransactionDTO recordSale(CreditTransactionDTO transactionDTO);
    
    CreditTransactionDTO recordPayment(CreditTransactionDTO transactionDTO);
    
    CreditTransactionDTO recordAdjustment(CreditTransactionDTO transactionDTO);
    
    CreditTransactionDTO getById(Long id);
    
    List<CreditTransactionDTO> getByCustomer(Long customerId);
    
    List<CreditTransactionDTO> getByDateRange(Long customerId, LocalDateTime startDate, LocalDateTime endDate);
    
    List<CreditTransactionDTO> getAll();
    
    void deleteTransaction(Long id);
}
