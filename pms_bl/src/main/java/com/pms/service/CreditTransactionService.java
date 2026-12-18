package com.pms.service;

import com.pms.dto.CreditTransactionDTO;

import java.math.BigDecimal;
import java.util.List;

public interface CreditTransactionService {

    // =========================================================
    // CREDIT SALE
    // =========================================================

    CreditTransactionDTO createCreditSale(
            Long tenantId,
            Long branchId,
            Long customerId,
            BigDecimal amount,
            String referenceNo,
            String remarks
    );

    // =========================================================
    // PAYMENT
    // =========================================================

    CreditTransactionDTO createPayment(
            Long tenantId,
            Long branchId,
            Long customerId,
            BigDecimal amount,
            String referenceNo,
            String remarks
    );

    // =========================================================
    // CUSTOMER HISTORY
    // =========================================================

    List<CreditTransactionDTO> getCustomerHistory(
            Long customerId,
            Long tenantId,
            Long branchId
    );
}