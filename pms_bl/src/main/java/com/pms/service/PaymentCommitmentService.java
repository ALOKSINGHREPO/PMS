package com.pms.service;

import com.pms.dto.PaymentCommitmentDTO;
import com.pms.entity.CreditCustomerEntity;
import com.pms.entity.PaymentCommitmentEntity;
import com.pms.repository.CreditCustomerRepository;
import com.pms.repository.PaymentCommitmentRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional
public class PaymentCommitmentService {

    @Autowired
    private PaymentCommitmentRepository commitmentRepository;

    @Autowired
    private CreditCustomerRepository customerRepository;

    // =====================================================
    // CREATE
    // =====================================================

    public PaymentCommitmentDTO create(
            Long tenantId,
            Long branchId,
            PaymentCommitmentDTO dto) {

        CreditCustomerEntity customer =
                customerRepository
                        .findByIdAndTenantIdAndBranchId(
                                dto.getCustomerId(),
                                tenantId,
                                branchId
                        )
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Customer not found"
                                )
                        );

        if (dto.getPromisedAmount() == null ||
                dto.getPromisedAmount()
                        .compareTo(BigDecimal.ZERO) <= 0) {

            throw new IllegalArgumentException(
                    "Promised amount must be greater than zero"
            );
        }

        if (dto.getDueDate() == null) {

            throw new IllegalArgumentException(
                    "Due date is required"
            );
        }

        BigDecimal balance =
                customer.getCurrentBalance() != null
                        ? customer.getCurrentBalance()
                        : BigDecimal.ZERO;

        if (dto.getPromisedAmount()
                .compareTo(balance) > 0) {

            throw new IllegalArgumentException(
                    "Commitment amount cannot exceed outstanding balance"
            );
        }

        PaymentCommitmentEntity entity =
                new PaymentCommitmentEntity();

        entity.setTenantId(tenantId);
        entity.setBranchId(branchId);
        entity.setCustomerId(dto.getCustomerId());

        entity.setPromisedAmount(
                dto.getPromisedAmount()
        );

        entity.setCommitmentDate(
                dto.getCommitmentDate() != null
                        ? dto.getCommitmentDate()
                        : LocalDate.now()
        );

        entity.setDueDate(dto.getDueDate());

        entity.setStatus("PENDING");

        entity.setPaidAmount(BigDecimal.ZERO);

        entity.setRemarks(dto.getRemarks());

        return toDTO(
                commitmentRepository.save(entity),
                customer.getCustomerName()
        );
    }

    // =====================================================
    // ALL COMMITMENTS
    // =====================================================

    public List<PaymentCommitmentDTO> getAll(
            Long tenantId,
            Long branchId) {

        updateStatuses(
                tenantId,
                branchId
        );

        return commitmentRepository
                .findByTenantIdAndBranchIdOrderByDueDateAsc(
                        tenantId,
                        branchId
                )
                .stream()
                .map(c -> {

                    String customerName =
                            customerRepository
                                    .findById(
                                            c.getCustomerId()
                                    )
                                    .map(
                                            CreditCustomerEntity::getCustomerName
                                    )
                                    .orElse("");

                    return toDTO(
                            c,
                            customerName
                    );
                })
                .collect(Collectors.toList());
    }

    // =====================================================
    // ALERTS
    // =====================================================

    public List<PaymentCommitmentDTO> getAlerts(
            Long tenantId,
            Long branchId,
            int daysAhead) {

        updateStatuses(
                tenantId,
                branchId
        );

        LocalDate today =
                LocalDate.now();

        LocalDate until =
                today.plusDays(daysAhead);

        return commitmentRepository
                .findByTenantIdAndBranchIdAndDueDateBetweenAndStatusNot(
                        tenantId,
                        branchId,
                        today.minusYears(10),
                        until,
                        "PAID"
                )
                .stream()
                .map(c -> {

                    String customerName =
                            customerRepository
                                    .findById(
                                            c.getCustomerId()
                                    )
                                    .map(
                                            CreditCustomerEntity::getCustomerName
                                    )
                                    .orElse("");

                    return toDTO(
                            c,
                            customerName
                    );
                })
                .collect(Collectors.toList());
    }

    // =====================================================
    // STATUS UPDATE
    // =====================================================

    private void updateStatuses(
            Long tenantId,
            Long branchId) {

        LocalDate today =
                LocalDate.now();

        List<PaymentCommitmentEntity> list =
                commitmentRepository
                        .findByTenantIdAndBranchIdOrderByDueDateAsc(
                                tenantId,
                                branchId
                        );

        for (PaymentCommitmentEntity c : list) {

            if ("PAID".equals(c.getStatus())) {
                continue;
            }

            BigDecimal paid =
                    c.getPaidAmount() != null
                            ? c.getPaidAmount()
                            : BigDecimal.ZERO;

            BigDecimal promised =
                    c.getPromisedAmount();

            if (paid.compareTo(promised) >= 0) {

                c.setStatus("PAID");

            } else if (c.getDueDate()
                    .isBefore(today)) {

                c.setStatus("OVERDUE");

            } else if (c.getDueDate()
                    .isEqual(today)) {

                c.setStatus("DUE_TODAY");

            } else {

                c.setStatus("PENDING");
            }

            commitmentRepository.save(c);
        }
    }

    // =====================================================
    // MAPPER
    // =====================================================

    private PaymentCommitmentDTO toDTO(
            PaymentCommitmentEntity entity,
            String customerName) {

        PaymentCommitmentDTO dto =
                new PaymentCommitmentDTO();

        dto.setId(entity.getId());

        dto.setTenantId(entity.getTenantId());
        dto.setBranchId(entity.getBranchId());

        dto.setCustomerId(entity.getCustomerId());

        dto.setCustomerName(customerName);

        dto.setPromisedAmount(
                entity.getPromisedAmount()
        );

        dto.setCommitmentDate(
                entity.getCommitmentDate()
        );

        dto.setDueDate(
                entity.getDueDate()
        );

        dto.setStatus(
                entity.getStatus()
        );

        dto.setPaidAmount(
                entity.getPaidAmount()
        );

        BigDecimal remaining =
                entity.getPromisedAmount()
                        .subtract(
                                entity.getPaidAmount()
                        );

        if (remaining.compareTo(BigDecimal.ZERO) < 0) {
            remaining = BigDecimal.ZERO;
        }

        dto.setRemainingAmount(remaining);

        dto.setRemarks(entity.getRemarks());

        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());

        return dto;
    }
}