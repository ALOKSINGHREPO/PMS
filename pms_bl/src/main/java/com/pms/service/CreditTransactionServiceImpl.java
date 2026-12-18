package com.pms.service;

import com.pms.dto.CreditTransactionDTO;
import com.pms.entity.CreditCustomerEntity;
import com.pms.entity.CreditTransactionEntity;
import com.pms.repository.CreditCustomerRepository;
import com.pms.repository.CreditTransactionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class CreditTransactionServiceImpl
        implements CreditTransactionService {

    private final CreditTransactionRepository transactionRepository;
    private final CreditCustomerRepository customerRepository;

    public CreditTransactionServiceImpl(
            CreditTransactionRepository transactionRepository,
            CreditCustomerRepository customerRepository) {

        this.transactionRepository = transactionRepository;
        this.customerRepository = customerRepository;
    }

    // =========================================================
    // CREDIT SALE
    // =========================================================

    @Override
    public CreditTransactionDTO createCreditSale(
            Long tenantId,
            Long branchId,
            Long customerId,
            BigDecimal amount,
            String referenceNo,
            String remarks) {

        validateIds(
                tenantId,
                branchId,
                customerId
        );

        validateAmount(amount);

        CreditCustomerEntity customer =
                getCustomer(
                        customerId,
                        tenantId,
                        branchId
                );

        validateActiveCustomer(customer);

        BigDecimal before =
                zeroIfNull(
                        customer.getCurrentBalance()
                );

        BigDecimal after =
                before.add(amount);

        BigDecimal creditLimit =
                zeroIfNull(
                        customer.getCreditLimit()
                );

        // -----------------------------------------------------
        // CREDIT LIMIT
        // -----------------------------------------------------

        if (creditLimit.signum() > 0
                && after.compareTo(creditLimit) > 0) {

            BigDecimal availableCredit =
                    creditLimit.subtract(before);

            throw new IllegalArgumentException(
                    "Credit limit exceeded. Available credit: "
                            + availableCredit
            );
        }

        return saveTransaction(
                customer,
                tenantId,
                branchId,
                customerId,
                "CREDIT_SALE",
                amount,
                before,
                after,
                referenceNo,
                remarks
        );
    }

    // =========================================================
    // PAYMENT
    // =========================================================

    @Override
    public CreditTransactionDTO createPayment(
            Long tenantId,
            Long branchId,
            Long customerId,
            BigDecimal amount,
            String referenceNo,
            String remarks) {

        validateIds(
                tenantId,
                branchId,
                customerId
        );

        validateAmount(amount);

        CreditCustomerEntity customer =
                getCustomer(
                        customerId,
                        tenantId,
                        branchId
                );

        validateActiveCustomer(customer);

        BigDecimal before =
                zeroIfNull(
                        customer.getCurrentBalance()
                );

        // -----------------------------------------------------
        // PAYMENT CANNOT EXCEED OUTSTANDING
        // -----------------------------------------------------

        if (amount.compareTo(before) > 0) {

            throw new IllegalArgumentException(
                    "Payment cannot exceed outstanding balance. "
                            + "Outstanding: "
                            + before
            );
        }

        BigDecimal after =
                before.subtract(amount);

        return saveTransaction(
                customer,
                tenantId,
                branchId,
                customerId,
                "PAYMENT",
                amount,
                before,
                after,
                referenceNo,
                remarks
        );
    }

    // =========================================================
    // SAVE TRANSACTION
    // =========================================================

    private CreditTransactionDTO saveTransaction(
            CreditCustomerEntity customer,
            Long tenantId,
            Long branchId,
            Long customerId,
            String transactionType,
            BigDecimal amount,
            BigDecimal before,
            BigDecimal after,
            String referenceNo,
            String remarks) {

        // -----------------------------------------------------
        // UPDATE CUSTOMER BALANCE
        // -----------------------------------------------------

        customer.setCurrentBalance(after);
        customer.setUpdatedAt(LocalDateTime.now());

        customerRepository.save(customer);

        // -----------------------------------------------------
        // CREATE TRANSACTION
        // -----------------------------------------------------

        CreditTransactionEntity entity =
                new CreditTransactionEntity();

        entity.setTenantId(tenantId);
        entity.setBranchId(branchId);
        entity.setCustomerId(customerId);

        entity.setTransactionType(transactionType);

        entity.setAmount(amount);

        entity.setBalanceBefore(before);
        entity.setBalanceAfter(after);

        entity.setTransactionDate(
                LocalDate.now()
        );

        entity.setReferenceNo(referenceNo);
        entity.setRemarks(remarks);

        CreditTransactionEntity saved =
                transactionRepository.save(entity);

        return toDTO(
                saved,
                customer.getCustomerName()
        );
    }

    // =========================================================
    // CUSTOMER HISTORY
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public List<CreditTransactionDTO> getCustomerHistory(
            Long customerId,
            Long tenantId,
            Long branchId) {

        validateIds(
                tenantId,
                branchId,
                customerId
        );

        CreditCustomerEntity customer =
                getCustomer(
                        customerId,
                        tenantId,
                        branchId
                );

        return transactionRepository
                .findByCustomerIdAndTenantIdAndBranchIdOrderByTransactionDateDescIdDesc(
                        customerId,
                        tenantId,
                        branchId
                )
                .stream()
                .map(transaction ->
                        toDTO(
                                transaction,
                                customer.getCustomerName()
                        )
                )
                .collect(Collectors.toList());
    }

    // =========================================================
    // GET CUSTOMER
    // =========================================================

    private CreditCustomerEntity getCustomer(
            Long customerId,
            Long tenantId,
            Long branchId) {

        return customerRepository
                .findByIdAndTenantIdAndBranchId(
                        customerId,
                        tenantId,
                        branchId
                )
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Credit customer not found for tenant "
                                        + tenantId
                                        + ", branch "
                                        + branchId
                                        + ", customer "
                                        + customerId
                        )
                );
    }

    // =========================================================
    // VALIDATE IDS
    // =========================================================

    private void validateIds(
            Long tenantId,
            Long branchId,
            Long customerId) {

        if (tenantId == null) {
            throw new IllegalArgumentException(
                    "Tenant ID is required"
            );
        }

        if (branchId == null) {
            throw new IllegalArgumentException(
                    "Branch ID is required"
            );
        }

        if (customerId == null) {
            throw new IllegalArgumentException(
                    "Customer ID is required"
            );
        }
    }

    // =========================================================
    // VALIDATE ACTIVE CUSTOMER
    // =========================================================

    private void validateActiveCustomer(
            CreditCustomerEntity customer) {

        if (!"ACTIVE".equalsIgnoreCase(
                customer.getStatus())) {

            throw new IllegalArgumentException(
                    "Customer account is not active"
            );
        }
    }

    // =========================================================
    // VALIDATE AMOUNT
    // =========================================================

    private void validateAmount(
            BigDecimal amount) {

        if (amount == null
                || amount.signum() <= 0) {

            throw new IllegalArgumentException(
                    "Amount must be greater than zero"
            );
        }
    }

    // =========================================================
    // DTO MAPPER
    // =========================================================

    private CreditTransactionDTO toDTO(
            CreditTransactionEntity entity,
            String customerName) {

        CreditTransactionDTO dto =
                new CreditTransactionDTO();

        dto.setId(entity.getId());

        dto.setTenantId(
                entity.getTenantId()
        );

        dto.setBranchId(
                entity.getBranchId()
        );

        dto.setCustomerId(
                entity.getCustomerId()
        );

        dto.setCustomerName(
                customerName
        );

        dto.setTransactionType(
                entity.getTransactionType()
        );

        dto.setAmount(
                entity.getAmount()
        );

        dto.setBalanceBefore(
                entity.getBalanceBefore()
        );

        dto.setBalanceAfter(
                entity.getBalanceAfter()
        );

        dto.setTransactionDate(
                entity.getTransactionDate()
        );

        dto.setReferenceNo(
                entity.getReferenceNo()
        );

        dto.setRemarks(
                entity.getRemarks()
        );

        dto.setCreatedAt(
                entity.getCreatedAt()
        );

        return dto;
    }

    // =========================================================
    // NULL SAFE BIG DECIMAL
    // =========================================================

    private BigDecimal zeroIfNull(
            BigDecimal value) {

        return value != null
                ? value
                : BigDecimal.ZERO;
    }
}