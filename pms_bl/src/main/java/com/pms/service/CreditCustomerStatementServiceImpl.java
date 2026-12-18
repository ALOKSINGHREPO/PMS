package com.pms.service;

import com.pms.MapStructMapper.CreditCustomerStatementMapper;
import com.pms.dto.CreditCustomerStatementDTO;
import com.pms.dto.CreditCustomerStatementRowDTO;
import com.pms.entity.CreditCustomerEntity;
import com.pms.entity.CreditTransactionEntity;
import com.pms.repository.CreditCustomerRepository;
import com.pms.repository.CreditTransactionRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class CreditCustomerStatementServiceImpl
        implements CreditCustomerStatementService {

    private final CreditTransactionRepository transactionRepository;

    private final CreditCustomerRepository customerRepository;

    private final CreditCustomerStatementMapper mapper;

    public CreditCustomerStatementServiceImpl(
            CreditTransactionRepository transactionRepository,
            CreditCustomerRepository customerRepository,
            CreditCustomerStatementMapper mapper) {

        this.transactionRepository =
                transactionRepository;

        this.customerRepository =
                customerRepository;

        this.mapper = mapper;
    }

    // =========================================================
    // GET STATEMENT
    // =========================================================

    @Override
    public CreditCustomerStatementDTO getStatement(
            Long customerId,
            Long tenantId,
            Long branchId,
            LocalDate fromDate,
            LocalDate toDate) {

        validateIds(
                customerId,
                tenantId,
                branchId
        );

        CreditCustomerEntity customer =
                getCustomer(
                        customerId,
                        tenantId,
                        branchId
                );

        /*
         * Default date range:
         *
         * fromDate = first day of current month
         * toDate   = today
         */
        if (fromDate == null) {
            fromDate =
                    LocalDate.now()
                            .withDayOfMonth(1);
        }

        if (toDate == null) {
            toDate = LocalDate.now();
        }

        if (fromDate.isAfter(toDate)) {
            throw new IllegalArgumentException(
                    "From date cannot be after To date"
            );
        }

        // -----------------------------------------------------
        // OPENING BALANCE
        // -----------------------------------------------------

        BigDecimal openingBalance =
                calculateOpeningBalance(
                        customer,
                        customerId,
                        tenantId,
                        branchId,
                        fromDate
                );

        // -----------------------------------------------------
        // PERIOD TRANSACTIONS
        // -----------------------------------------------------

        List<CreditTransactionEntity> transactions =
                transactionRepository
                        .findByCustomerIdAndTenantIdAndBranchIdAndTransactionDateBetweenOrderByTransactionDateAscIdAsc(
                                customerId,
                                tenantId,
                                branchId,
                                fromDate,
                                toDate
                        );

        // -----------------------------------------------------
        // TOTALS
        // -----------------------------------------------------

        BigDecimal totalCreditSales =
                transactions.stream()
                        .filter(transaction ->
                                "CREDIT_SALE".equalsIgnoreCase(
                                        transaction.getTransactionType()
                                )
                        )
                        .map(transaction ->
                                zeroIfNull(
                                        transaction.getAmount()
                                )
                        )
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        BigDecimal totalPayments =
                transactions.stream()
                        .filter(transaction ->
                                "PAYMENT".equalsIgnoreCase(
                                        transaction.getTransactionType()
                                )
                        )
                        .map(transaction ->
                                zeroIfNull(
                                        transaction.getAmount()
                                )
                        )
                        .reduce(
                                BigDecimal.ZERO,
                                BigDecimal::add
                        );

        // -----------------------------------------------------
        // CLOSING BALANCE
        // -----------------------------------------------------

        BigDecimal closingBalance =
                openingBalance
                        .add(totalCreditSales)
                        .subtract(totalPayments);

        // -----------------------------------------------------
        // ROWS
        // -----------------------------------------------------

        List<CreditCustomerStatementRowDTO> rows =
                transactions.stream()
                        .map(mapper::toRowDTO)
                        .collect(Collectors.toList());

        // -----------------------------------------------------
        // DTO
        // -----------------------------------------------------

        CreditCustomerStatementDTO dto =
                new CreditCustomerStatementDTO();

        dto.setTenantId(tenantId);

        dto.setBranchId(branchId);

        dto.setCustomerId(customerId);

        dto.setCustomerName(
                customer.getCustomerName()
        );

        dto.setFromDate(fromDate);

        dto.setToDate(toDate);

        dto.setOpeningBalance(
                openingBalance
        );

        dto.setTotalCreditSales(
                totalCreditSales
        );

        dto.setTotalPayments(
                totalPayments
        );

        dto.setClosingBalance(
                closingBalance
        );

        dto.setTransactionCount(
                rows.size()
        );

        dto.setTransactions(rows);

        return dto;
    }

    // =========================================================
    // OPENING BALANCE
    // =========================================================

    private BigDecimal calculateOpeningBalance(
            CreditCustomerEntity customer,
            Long customerId,
            Long tenantId,
            Long branchId,
            LocalDate fromDate) {

        /*
         * If the statement starts from the customer's
         * first day, opening balance should be the
         * customer's opening/current historical balance.
         *
         * For a normal statement:
         *
         * opening =
         * customer opening balance
         * +
         * credit sales before fromDate
         * -
         * payments before fromDate
         */

        BigDecimal openingBalance =
                zeroIfNull(
                        customer.getOpeningBalance()
                );

        List<CreditTransactionEntity> previousTransactions =
                transactionRepository
                        .findByCustomerIdAndTenantIdAndBranchIdAndTransactionDateBeforeOrderByTransactionDateDescIdDesc(
                                customerId,
                                tenantId,
                                branchId,
                                fromDate
                        );

        /*
         * Repository returns newest first.
         * Order does not matter for calculating totals.
         */
        for (CreditTransactionEntity transaction
                : previousTransactions) {

            BigDecimal amount =
                    zeroIfNull(
                            transaction.getAmount()
                    );

            if ("CREDIT_SALE".equalsIgnoreCase(
                    transaction.getTransactionType())) {

                openingBalance =
                        openingBalance.add(amount);

            } else if ("PAYMENT".equalsIgnoreCase(
                    transaction.getTransactionType())) {

                openingBalance =
                        openingBalance.subtract(amount);
            }
        }

        return openingBalance;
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
                        new RuntimeException(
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
            Long customerId,
            Long tenantId,
            Long branchId) {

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
    // NULL SAFE
    // =========================================================

    private BigDecimal zeroIfNull(
            BigDecimal value) {

        return value != null
                ? value
                : BigDecimal.ZERO;
    }
}