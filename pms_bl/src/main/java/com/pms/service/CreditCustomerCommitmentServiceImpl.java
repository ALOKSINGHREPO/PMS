package com.pms.service;

import com.pms.MapStructMapper.CreditCustomerCommitmentMapper;
import com.pms.dto.CreditCustomerCommitmentDTO;
import com.pms.entity.CreditCustomerCommitmentEntity;
import com.pms.entity.CreditCustomerEntity;
import com.pms.repository.CreditCustomerCommitmentRepository;
import com.pms.repository.CreditCustomerRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class CreditCustomerCommitmentServiceImpl
        implements CreditCustomerCommitmentService {

    private final CreditCustomerCommitmentRepository commitmentRepository;

    private final CreditCustomerRepository customerRepository;

    private final CreditCustomerCommitmentMapper mapper;

    public CreditCustomerCommitmentServiceImpl(
            CreditCustomerCommitmentRepository commitmentRepository,
            CreditCustomerRepository customerRepository,
            CreditCustomerCommitmentMapper mapper) {

        this.commitmentRepository = commitmentRepository;
        this.customerRepository = customerRepository;
        this.mapper = mapper;
    }

    // =========================================================
    // CREATE
    // =========================================================

    @Override
    public CreditCustomerCommitmentDTO create(
            CreditCustomerCommitmentDTO request) {

        validateRequest(request);

        CreditCustomerEntity customer =
                getCustomer(
                        request.getCustomerId(),
                        request.getTenantId(),
                        request.getBranchId()
                );

        validateActiveCustomer(customer);

        LocalDate commitmentDate =
                request.getCommitmentDate();

        if (commitmentDate == null) {
            commitmentDate = LocalDate.now();
        }

        LocalDate dueDate =
                request.getDueDate();

        if (dueDate == null) {
            throw new IllegalArgumentException(
                    "Due date is required"
            );
        }

        if (dueDate.isBefore(commitmentDate)) {
            throw new IllegalArgumentException(
                    "Due date cannot be before commitment date"
            );
        }

        BigDecimal amount =
                request.getAmount();

        validateAmount(amount);

        CreditCustomerCommitmentEntity entity =
                new CreditCustomerCommitmentEntity();

        entity.setTenantId(
                request.getTenantId()
        );

        entity.setBranchId(
                request.getBranchId()
        );

        entity.setCustomerId(
                request.getCustomerId()
        );

        entity.setCommitmentDate(
                commitmentDate
        );

        entity.setDueDate(
                dueDate
        );

        entity.setAmount(
                amount
        );

        entity.setPaidAmount(
                BigDecimal.ZERO
        );

        entity.setRemainingAmount(
                amount
        );

        entity.setStatus(
                "PENDING"
        );

        entity.setReferenceNo(
                clean(request.getReferenceNo())
        );

        entity.setRemarks(
                clean(request.getRemarks())
        );

        CreditCustomerCommitmentEntity saved =
                commitmentRepository.save(entity);

        return mapper.toDTO(
                saved,
                customer.getCustomerName()
        );
    }

    // =========================================================
    // GET BY ID
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public CreditCustomerCommitmentDTO getById(
            Long id,
            Long tenantId,
            Long branchId) {

        CreditCustomerCommitmentEntity entity =
                commitmentRepository
                        .findByIdAndTenantIdAndBranchId(
                                id,
                                tenantId,
                                branchId
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Commitment not found"
                                )
                        );

        CreditCustomerEntity customer =
                getCustomer(
                        entity.getCustomerId(),
                        tenantId,
                        branchId
                );

        /*
         * Do not modify the entity inside read-only operation.
         * Calculate status dynamically.
         */
        applyCalculatedStatus(entity);

        return mapper.toDTO(
                entity,
                customer.getCustomerName()
        );
    }

    // =========================================================
    // CUSTOMER COMMITMENTS
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public List<CreditCustomerCommitmentDTO>
    getCustomerCommitments(
            Long customerId,
            Long tenantId,
            Long branchId) {

        CreditCustomerEntity customer =
                getCustomer(
                        customerId,
                        tenantId,
                        branchId
                );

        List<CreditCustomerCommitmentEntity> entities =
                commitmentRepository
                        .findByCustomerIdAndTenantIdAndBranchIdOrderByDueDateAscIdDesc(
                                customerId,
                                tenantId,
                                branchId
                        );

        return entities
                .stream()
                .map(entity -> {

                    applyCalculatedStatus(entity);

                    return mapper.toDTO(
                            entity,
                            customer.getCustomerName()
                    );

                })
                .collect(Collectors.toList());
    }

    // =========================================================
    // UPDATE
    // =========================================================

    @Override
    public CreditCustomerCommitmentDTO update(
            Long id,
            CreditCustomerCommitmentDTO request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Request is required"
            );
        }

        if (request.getTenantId() == null) {
            throw new IllegalArgumentException(
                    "Tenant ID is required"
            );
        }

        if (request.getBranchId() == null) {
            throw new IllegalArgumentException(
                    "Branch ID is required"
            );
        }

        CreditCustomerCommitmentEntity entity =
                commitmentRepository
                        .findByIdAndTenantIdAndBranchId(
                                id,
                                request.getTenantId(),
                                request.getBranchId()
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Commitment not found"
                                )
                        );

        /*
         * Refresh current status before deciding
         * whether modification is allowed.
         */
        updateStatus(entity);

        if ("PAID".equals(entity.getStatus())) {
            throw new IllegalArgumentException(
                    "Paid commitment cannot be modified"
            );
        }

        if ("CANCELLED".equals(entity.getStatus())) {
            throw new IllegalArgumentException(
                    "Cancelled commitment cannot be modified"
            );
        }

        if (request.getDueDate() == null) {
            throw new IllegalArgumentException(
                    "Due date is required"
            );
        }

        /*
         * Keep existing commitment date if the UI
         * doesn't send a new one.
         */
        LocalDate commitmentDate =
                request.getCommitmentDate();

        if (commitmentDate == null) {
            commitmentDate =
                    entity.getCommitmentDate();
        }

        if (commitmentDate == null) {
            commitmentDate =
                    LocalDate.now();
        }

        if (request.getDueDate()
                .isBefore(commitmentDate)) {

            throw new IllegalArgumentException(
                    "Due date cannot be before commitment date"
            );
        }

        validateAmount(
                request.getAmount()
        );

        BigDecimal paidAmount =
                zeroIfNull(
                        entity.getPaidAmount()
                );

        if (request.getAmount()
                .compareTo(paidAmount) < 0) {

            throw new IllegalArgumentException(
                    "Commitment amount cannot be less than paid amount"
            );
        }

        /*
         * Update editable fields.
         */
        mapper.updateEntity(
                entity,
                request
        );

        entity.setCommitmentDate(
                commitmentDate
        );

        entity.setPaidAmount(
                paidAmount
        );

        entity.setRemainingAmount(
                request.getAmount()
                        .subtract(paidAmount)
        );

        updateStatus(entity);

        CreditCustomerEntity customer =
                getCustomer(
                        entity.getCustomerId(),
                        entity.getTenantId(),
                        entity.getBranchId()
                );

        CreditCustomerCommitmentEntity saved =
                commitmentRepository.save(entity);

        return mapper.toDTO(
                saved,
                customer.getCustomerName()
        );
    }

    // =========================================================
    // CANCEL
    // =========================================================

    @Override
    public CreditCustomerCommitmentDTO cancel(
            Long id,
            Long tenantId,
            Long branchId) {

        CreditCustomerCommitmentEntity entity =
                commitmentRepository
                        .findByIdAndTenantIdAndBranchId(
                                id,
                                tenantId,
                                branchId
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Commitment not found"
                                )
                        );

        updateStatus(entity);

        if ("PAID".equals(entity.getStatus())) {
            throw new IllegalArgumentException(
                    "Paid commitment cannot be cancelled"
            );
        }

        if ("CANCELLED".equals(entity.getStatus())) {
            throw new IllegalArgumentException(
                    "Commitment is already cancelled"
            );
        }

        entity.setStatus(
                "CANCELLED"
        );

        CreditCustomerCommitmentEntity saved =
                commitmentRepository.save(entity);

        CreditCustomerEntity customer =
                getCustomer(
                        entity.getCustomerId(),
                        tenantId,
                        branchId
                );

        return mapper.toDTO(
                saved,
                customer.getCustomerName()
        );
    }

    // =========================================================
    // RECORD PAYMENT AGAINST COMMITMENT
    // =========================================================

    @Override
    public CreditCustomerCommitmentDTO recordPayment(
            Long id,
            Long tenantId,
            Long branchId,
            BigDecimal amount) {

        validateAmount(amount);

        CreditCustomerCommitmentEntity entity =
                commitmentRepository
                        .findByIdAndTenantIdAndBranchId(
                                id,
                                tenantId,
                                branchId
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Commitment not found"
                                )
                        );

        updateStatus(entity);

        if ("CANCELLED".equals(entity.getStatus())) {
            throw new IllegalArgumentException(
                    "Cancelled commitment cannot receive payment"
            );
        }

        if ("PAID".equals(entity.getStatus())) {
            throw new IllegalArgumentException(
                    "Commitment is already fully paid"
            );
        }

        BigDecimal remaining =
                zeroIfNull(
                        entity.getRemainingAmount()
                );

        if (amount.compareTo(remaining) > 0) {
            throw new IllegalArgumentException(
                    "Payment cannot exceed commitment remaining amount"
            );
        }

        BigDecimal paid =
                zeroIfNull(
                        entity.getPaidAmount()
                );

        BigDecimal newPaid =
                paid.add(amount);

        BigDecimal newRemaining =
                entity.getAmount()
                        .subtract(newPaid);

        if (newRemaining.signum() < 0) {
            newRemaining = BigDecimal.ZERO;
        }

        entity.setPaidAmount(
                newPaid
        );

        entity.setRemainingAmount(
                newRemaining
        );

        updateStatus(entity);

        CreditCustomerCommitmentEntity saved =
                commitmentRepository.save(entity);

        CreditCustomerEntity customer =
                getCustomer(
                        entity.getCustomerId(),
                        tenantId,
                        branchId
                );

        return mapper.toDTO(
                saved,
                customer.getCustomerName()
        );
    }

    // =========================================================
    // PENDING
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public List<CreditCustomerCommitmentDTO>
    getPendingCommitments(
            Long tenantId,
            Long branchId) {

        List<CreditCustomerCommitmentEntity> entities =
                commitmentRepository
                        .findByTenantIdAndBranchIdAndStatusOrderByDueDateAsc(
                                tenantId,
                                branchId,
                                "PENDING"
                        );

        return entities
                .stream()
                .map(entity -> {

                    applyCalculatedStatus(entity);

                    return mapper.toDTO(
                            entity,
                            getCustomerName(
                                    entity.getCustomerId(),
                                    tenantId,
                                    branchId
                            )
                    );

                })
                .collect(Collectors.toList());
    }

    // =========================================================
    // OVERDUE
    // =========================================================

    @Override
    @Transactional(readOnly = true)
    public List<CreditCustomerCommitmentDTO>
    getOverdueCommitments(
            Long tenantId,
            Long branchId) {

        List<CreditCustomerCommitmentEntity> entities =
                commitmentRepository
                        .findByTenantIdAndBranchIdAndDueDateBeforeAndStatusIn(
                                tenantId,
                                branchId,
                                LocalDate.now(),
                                Arrays.asList(
                                        "PENDING",
                                        "PARTIAL",
                                        "OVERDUE"
                                )
                        );

        return entities
                .stream()
                .map(entity -> {

                    applyCalculatedStatus(entity);

                    return mapper.toDTO(
                            entity,
                            getCustomerName(
                                    entity.getCustomerId(),
                                    tenantId,
                                    branchId
                            )
                    );

                })
                .collect(Collectors.toList());
    }

    // =========================================================
    // STATUS - FOR WRITE OPERATIONS
    // =========================================================

    private void updateStatus(
            CreditCustomerCommitmentEntity entity) {

        BigDecimal amount =
                zeroIfNull(
                        entity.getAmount()
                );

        BigDecimal paid =
                zeroIfNull(
                        entity.getPaidAmount()
                );

        BigDecimal remaining =
                amount.subtract(paid);

        if (remaining.signum() < 0) {
            remaining = BigDecimal.ZERO;
        }

        entity.setRemainingAmount(
                remaining
        );

        if (remaining.signum() == 0) {

            entity.setStatus(
                    "PAID"
            );

        } else if (
                entity.getDueDate() != null
                &&
                entity.getDueDate()
                        .isBefore(LocalDate.now())
        ) {

            entity.setStatus(
                    "OVERDUE"
            );

        } else if (paid.signum() > 0) {

            entity.setStatus(
                    "PARTIAL"
            );

        } else {

            entity.setStatus(
                    "PENDING"
            );
        }
    }

    // =========================================================
    // STATUS - FOR READ OPERATIONS
    // =========================================================

    private void applyCalculatedStatus(
            CreditCustomerCommitmentEntity entity) {

        if ("CANCELLED".equals(entity.getStatus())) {
            return;
        }

        BigDecimal amount =
                zeroIfNull(
                        entity.getAmount()
                );

        BigDecimal paid =
                zeroIfNull(
                        entity.getPaidAmount()
                );

        BigDecimal remaining =
                amount.subtract(paid);

        if (remaining.signum() < 0) {
            remaining = BigDecimal.ZERO;
        }

        entity.setRemainingAmount(
                remaining
        );

        if (remaining.signum() == 0) {

            entity.setStatus("PAID");

        } else if (
                entity.getDueDate() != null
                &&
                entity.getDueDate()
                        .isBefore(LocalDate.now())
        ) {

            entity.setStatus("OVERDUE");

        } else if (paid.signum() > 0) {

            entity.setStatus("PARTIAL");

        } else {

            entity.setStatus("PENDING");
        }
    }

    // =========================================================
    // VALIDATION
    // =========================================================

    private void validateRequest(
            CreditCustomerCommitmentDTO request) {

        if (request == null) {
            throw new IllegalArgumentException(
                    "Request is required"
            );
        }

        if (request.getTenantId() == null) {
            throw new IllegalArgumentException(
                    "Tenant ID is required"
            );
        }

        if (request.getBranchId() == null) {
            throw new IllegalArgumentException(
                    "Branch ID is required"
            );
        }

        if (request.getCustomerId() == null) {
            throw new IllegalArgumentException(
                    "Customer ID is required"
            );
        }

        if (request.getDueDate() == null) {
            throw new IllegalArgumentException(
                    "Due date is required"
            );
        }

        validateAmount(
                request.getAmount()
        );
    }

    private void validateAmount(
            BigDecimal amount) {

        if (
                amount == null
                ||
                amount.signum() <= 0
        ) {
            throw new IllegalArgumentException(
                    "Amount must be greater than zero"
            );
        }
    }

    // =========================================================
    // ACTIVE CUSTOMER
    // =========================================================

    private void validateActiveCustomer(
            CreditCustomerEntity customer) {

        if (
                customer.getStatus() == null
                ||
                !"ACTIVE".equalsIgnoreCase(
                        customer.getStatus()
                )
        ) {

            throw new IllegalArgumentException(
                    "Customer account is not active"
            );
        }
    }

    // =========================================================
    // CUSTOMER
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

    private String getCustomerName(
            Long customerId,
            Long tenantId,
            Long branchId) {

        return getCustomer(
                customerId,
                tenantId,
                branchId
        ).getCustomerName();
    }

    // =========================================================
    // HELPERS
    // =========================================================

    private BigDecimal zeroIfNull(
            BigDecimal value) {

        return value != null
                ? value
                : BigDecimal.ZERO;
    }

    private String clean(String value) {

        if (value == null) {
            return null;
        }

        String result =
                value.trim();

        return result.isEmpty()
                ? null
                : result;
    }
}