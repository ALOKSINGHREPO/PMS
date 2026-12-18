package com.pms.service;

import com.pms.dto.CreditCustomerCommitmentDTO;

import java.math.BigDecimal;
import java.util.List;

public interface CreditCustomerCommitmentService {

    CreditCustomerCommitmentDTO create(
            CreditCustomerCommitmentDTO request
    );

    CreditCustomerCommitmentDTO getById(
            Long id,
            Long tenantId,
            Long branchId
    );

    List<CreditCustomerCommitmentDTO> getCustomerCommitments(
            Long customerId,
            Long tenantId,
            Long branchId
    );

    CreditCustomerCommitmentDTO update(
            Long id,
            CreditCustomerCommitmentDTO request
    );

    CreditCustomerCommitmentDTO cancel(
            Long id,
            Long tenantId,
            Long branchId
    );

    CreditCustomerCommitmentDTO recordPayment(
            Long id,
            Long tenantId,
            Long branchId,
            BigDecimal amount
    );

    List<CreditCustomerCommitmentDTO> getPendingCommitments(
            Long tenantId,
            Long branchId
    );

    List<CreditCustomerCommitmentDTO> getOverdueCommitments(
            Long tenantId,
            Long branchId
    );
}