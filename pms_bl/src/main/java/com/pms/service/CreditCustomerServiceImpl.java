package com.pms.service;

import com.pms.MapStructMapper.CreditCustomerMapper;
import com.pms.dto.CreditCustomerDTO;
import com.pms.entity.CreditCustomerEntity;
import com.pms.repository.CreditCustomerRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class CreditCustomerServiceImpl
        implements CreditCustomerService {

    private final CreditCustomerRepository customerRepository;
    private final CreditCustomerMapper customerMapper;

    public CreditCustomerServiceImpl(
            CreditCustomerRepository customerRepository,
            CreditCustomerMapper customerMapper) {

        this.customerRepository = customerRepository;
        this.customerMapper = customerMapper;
    }

    // =========================================================
    // CREATE CUSTOMER
    // =========================================================

    @Override
    public CreditCustomerDTO create(
            CreditCustomerDTO dto) {

        if (dto == null) {
            throw new IllegalArgumentException(
                    "Customer data is required");
        }

        if (dto.getTenantId() == null) {
            throw new IllegalArgumentException(
                    "Tenant ID is required");
        }

        if (dto.getBranchId() == null) {
            throw new IllegalArgumentException(
                    "Branch ID is required");
        }

        if (dto.getCustomerCode() == null
                || dto.getCustomerCode().trim().isEmpty()) {

            throw new IllegalArgumentException(
                    "Customer code is required");
        }

        if (dto.getCustomerName() == null
                || dto.getCustomerName().trim().isEmpty()) {

            throw new IllegalArgumentException(
                    "Customer name is required");
        }

        String customerCode =
                dto.getCustomerCode().trim();

        String customerName =
                dto.getCustomerName().trim();

        // =====================================================
        // DUPLICATE CUSTOMER CODE
        // =====================================================

        customerRepository
                .findByTenantIdAndBranchIdAndCustomerCode(
                        dto.getTenantId(),
                        dto.getBranchId(),
                        customerCode)
                .ifPresent(existing -> {

                    throw new IllegalArgumentException(
                            "Customer code already exists: "
                                    + customerCode);
                });

        // =====================================================
        // CREATE CUSTOMER
        // =====================================================

        CreditCustomerEntity entity =
                new CreditCustomerEntity();

        entity.setTenantId(dto.getTenantId());
        entity.setBranchId(dto.getBranchId());

        entity.setCustomerCode(customerCode);
        entity.setCustomerName(customerName);

        entity.setMobile(dto.getMobile());
        entity.setEmail(dto.getEmail());
        entity.setAddress(dto.getAddress());

        // =====================================================
        // CREDIT LIMIT
        // =====================================================

        BigDecimal creditLimit =
                zero(dto.getCreditLimit());

        if (creditLimit.signum() < 0) {
            throw new IllegalArgumentException(
                    "Credit limit cannot be negative");
        }

        entity.setCreditLimit(creditLimit);

        // =====================================================
        // OPENING BALANCE
        // =====================================================

        BigDecimal openingBalance =
                zero(dto.getOpeningBalance());

        if (openingBalance.signum() < 0) {
            throw new IllegalArgumentException(
                    "Opening balance cannot be negative");
        }

        entity.setOpeningBalance(openingBalance);
        entity.setCurrentBalance(openingBalance);

        // =====================================================
        // CREDIT DAYS
        // =====================================================

        entity.setCreditDays(
                dto.getCreditDays() == null
                        ? 0
                        : Math.max(0, dto.getCreditDays()));

        // =====================================================
        // STATUS
        // =====================================================

        entity.setStatus(
                dto.getStatus() == null
                        ? "ACTIVE"
                        : dto.getStatus().trim());

        // =====================================================
        // AUDIT
        // =====================================================

        LocalDateTime now =
                LocalDateTime.now();

        entity.setCreatedAt(now);
        entity.setUpdatedAt(now);

        // =====================================================
        // SAVE
        // =====================================================

        CreditCustomerEntity saved =
                customerRepository.save(entity);

        return customerMapper.toDTO(saved);
    }

    // =========================================================
    // UPDATE CUSTOMER
    // =========================================================

    @Override
    public CreditCustomerDTO update(
            Long id,
            CreditCustomerDTO dto) {

        if (id == null) {
            throw new IllegalArgumentException(
                    "Customer ID is required");
        }

        if (dto == null) {
            throw new IllegalArgumentException(
                    "Customer data is required");
        }

        CreditCustomerEntity entity =
                customerRepository
                        .findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Credit customer not found: "
                                                + id));

        // =====================================================
        // CUSTOMER CODE
        // =====================================================

        if (dto.getCustomerCode() != null
                && !dto.getCustomerCode()
                .trim()
                .isEmpty()) {

            String newCode =
                    dto.getCustomerCode().trim();

            if (!newCode.equals(
                    entity.getCustomerCode())) {

                customerRepository
                        .findByTenantIdAndBranchIdAndCustomerCode(
                                entity.getTenantId(),
                                entity.getBranchId(),
                                newCode)
                        .ifPresent(existing -> {

                            if (!existing.getId().equals(id)) {

                                throw new IllegalArgumentException(
                                        "Customer code already exists: "
                                                + newCode);
                            }
                        });

                entity.setCustomerCode(newCode);
            }
        }

        // =====================================================
        // CUSTOMER NAME
        // =====================================================

        if (dto.getCustomerName() != null
                && !dto.getCustomerName()
                .trim()
                .isEmpty()) {

            entity.setCustomerName(
                    dto.getCustomerName().trim());
        }

        // =====================================================
        // CONTACT DETAILS
        // =====================================================

        entity.setMobile(dto.getMobile());
        entity.setEmail(dto.getEmail());
        entity.setAddress(dto.getAddress());

        // =====================================================
        // CREDIT LIMIT
        // =====================================================

        if (dto.getCreditLimit() != null) {

            if (dto.getCreditLimit().signum() < 0) {
                throw new IllegalArgumentException(
                        "Credit limit cannot be negative");
            }

            entity.setCreditLimit(
                    dto.getCreditLimit());
        }

        // =====================================================
        // CREDIT DAYS
        // =====================================================

        if (dto.getCreditDays() != null) {

            if (dto.getCreditDays() < 0) {
                throw new IllegalArgumentException(
                        "Credit days cannot be negative");
            }

            entity.setCreditDays(
                    dto.getCreditDays());
        }

        // =====================================================
        // STATUS
        // =====================================================

        if (dto.getStatus() != null
                && !dto.getStatus().trim().isEmpty()) {

            entity.setStatus(
                    dto.getStatus().trim());
        }

        entity.setUpdatedAt(
                LocalDateTime.now());

        CreditCustomerEntity updated =
                customerRepository.save(entity);

        return customerMapper.toDTO(updated);
    }

    // =========================================================
    // GET BY ID
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public Optional<CreditCustomerDTO> getById(
            Long id) {

        if (id == null) {
            return Optional.empty();
        }

        return customerRepository
                .findById(id)
                .map(customerMapper::toDTO);
    }

    // =========================================================
    // GET ALL
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public List<CreditCustomerDTO> getAll() {

        return customerRepository
                .findAll()
                .stream()
                .map(customerMapper::toDTO)
                .collect(Collectors.toList());
    }

    // =========================================================
    // GET BY TENANT + BRANCH
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public List<CreditCustomerDTO> getByTenantAndBranch(
            Long tenantId,
            Long branchId) {

        if (tenantId == null) {
            throw new IllegalArgumentException(
                    "Tenant ID is required");
        }

        if (branchId == null) {
            throw new IllegalArgumentException(
                    "Branch ID is required");
        }

        return customerRepository
                .findByTenantIdAndBranchId(
                        tenantId,
                        branchId)
                .stream()
                .map(customerMapper::toDTO)
                .collect(Collectors.toList());
    }

    // =========================================================
    // DELETE
    // =========================================================

    @Override
    public void delete(Long id) {

        if (id == null) {
            throw new IllegalArgumentException(
                    "Customer ID is required");
        }

        CreditCustomerEntity customer =
                customerRepository
                        .findById(id)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Credit customer not found: "
                                                + id));

        BigDecimal currentBalance =
                zero(customer.getCurrentBalance());

        if (currentBalance.signum() > 0) {

            throw new IllegalArgumentException(
                    "Cannot delete customer with outstanding balance");
        }

        customerRepository.delete(customer);
    }

    // =========================================================
    // OUTSTANDING BALANCE
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public BigDecimal getOutstandingBalance(
            Long tenantId,
            Long branchId,
            Long customerId) {

        CreditCustomerEntity customer =
                getCustomer(
                        customerId,
                        tenantId,
                        branchId);

        return zero(
                customer.getCurrentBalance());
    }

    // =========================================================
    // CAN MAKE CREDIT SALE
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public boolean canMakeCreditSale(
            Long tenantId,
            Long branchId,
            Long customerId,
            BigDecimal amount) {

        validateAmount(amount);

        CreditCustomerEntity customer =
                getCustomer(
                        customerId,
                        tenantId,
                        branchId);

        validateActiveCustomer(customer);

        BigDecimal limit =
                zero(customer.getCreditLimit());

        /*
         * Credit limit = 0 means unlimited credit.
         */
        if (limit.signum() == 0) {
            return true;
        }

        BigDecimal currentBalance =
                zero(customer.getCurrentBalance());

        BigDecimal newBalance =
                currentBalance.add(amount);

        return newBalance.compareTo(limit) <= 0;
    }

    // =========================================================
    // GET CUSTOMER
    // =========================================================

    private CreditCustomerEntity getCustomer(
            Long customerId,
            Long tenantId,
            Long branchId) {

        if (customerId == null) {
            throw new IllegalArgumentException(
                    "Customer ID is required");
        }

        if (tenantId == null) {
            throw new IllegalArgumentException(
                    "Tenant ID is required");
        }

        if (branchId == null) {
            throw new IllegalArgumentException(
                    "Branch ID is required");
        }

        return customerRepository
                .findByIdAndTenantIdAndBranchId(
                        customerId,
                        tenantId,
                        branchId)
                .orElseThrow(() ->
                        new RuntimeException(
                                "Credit customer not found for tenant "
                                        + tenantId
                                        + ", branch "
                                        + branchId
                                        + ", customer "
                                        + customerId));
    }

    // =========================================================
    // VALIDATE ACTIVE CUSTOMER
    // =========================================================

    private void validateActiveCustomer(
            CreditCustomerEntity customer) {

        if (!"ACTIVE".equalsIgnoreCase(
                customer.getStatus())) {

            throw new IllegalArgumentException(
                    "Customer account is not active");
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
                    "Amount must be greater than zero");
        }
    }

    // =========================================================
    // NULL SAFE BIG DECIMAL
    // =========================================================

    private BigDecimal zero(
            BigDecimal value) {

        return value == null
                ? BigDecimal.ZERO
                : value;
    }
}