package com.pms.repository;

import com.pms.entity.CreditTransactionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface CreditTransactionRepository extends JpaRepository<CreditTransactionEntity, Long> {
    
    List<CreditTransactionEntity> findByCustomerId(Long customerId);
    
    List<CreditTransactionEntity> findByBranchId(Long branchId);
    
    List<CreditTransactionEntity> findByCustomerIdAndTransactionDateBetween(
        Long customerId, LocalDateTime startDate, LocalDateTime endDate);
    
    List<CreditTransactionEntity> findByTransactionType(CreditTransactionEntity.TransactionType transactionType);
}
