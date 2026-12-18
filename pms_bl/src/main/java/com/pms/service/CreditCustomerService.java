package com.pms.service;

import com.pms.dto.CreditCustomerDTO;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface CreditCustomerService {

    // =========================================================
    // CUSTOMER MANAGEMENT
    // =========================================================

    CreditCustomerDTO create(
            CreditCustomerDTO dto);

    CreditCustomerDTO update(
            Long id,
            CreditCustomerDTO dto);

    Optional<CreditCustomerDTO> getById(
            Long id);

    List<CreditCustomerDTO> getAll();

    List<CreditCustomerDTO> getByTenantAndBranch(
            Long tenantId,
            Long branchId);

    void delete(
            Long id);

    // =========================================================
    // BALANCE
    // =========================================================

    BigDecimal getOutstandingBalance(
            Long tenantId,
            Long branchId,
            Long customerId);

    // =========================================================
    // CREDIT LIMIT CHECK
    // =========================================================

    boolean canMakeCreditSale(
            Long tenantId,
            Long branchId,
            Long customerId,
            BigDecimal amount);
}