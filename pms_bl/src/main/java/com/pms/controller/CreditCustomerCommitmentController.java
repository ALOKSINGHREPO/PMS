package com.pms.controller;

import com.pms.dto.CreditCustomerCommitmentDTO;
import com.pms.service.CreditCustomerCommitmentService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/credit-customer-commitments")
@CrossOrigin
public class CreditCustomerCommitmentController {

    private final CreditCustomerCommitmentService service;

    public CreditCustomerCommitmentController(
            CreditCustomerCommitmentService service) {

        this.service = service;
    }

    // =========================================================
    // CREATE
    // =========================================================

    @PostMapping
    public ResponseEntity<CreditCustomerCommitmentDTO> create(
            @RequestBody CreditCustomerCommitmentDTO request) {

        return ResponseEntity.ok(
                service.create(request)
        );
    }

    // =========================================================
    // GET BY ID
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<CreditCustomerCommitmentDTO> getById(

            @PathVariable Long id,

            @RequestParam Long tenantId,

            @RequestParam Long branchId) {

        return ResponseEntity.ok(
                service.getById(
                        id,
                        tenantId,
                        branchId
                )
        );
    }

    // =========================================================
    // CUSTOMER COMMITMENTS
    // =========================================================

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<CreditCustomerCommitmentDTO>>
    getCustomerCommitments(

            @PathVariable Long customerId,

            @RequestParam Long tenantId,

            @RequestParam Long branchId) {

        return ResponseEntity.ok(
                service.getCustomerCommitments(
                        customerId,
                        tenantId,
                        branchId
                )
        );
    }

    // =========================================================
    // UPDATE
    // =========================================================

    @PutMapping("/{id}")
    public ResponseEntity<CreditCustomerCommitmentDTO> update(

            @PathVariable Long id,

            @RequestBody CreditCustomerCommitmentDTO request) {

        return ResponseEntity.ok(
                service.update(
                        id,
                        request
                )
        );
    }

    // =========================================================
    // CANCEL
    // =========================================================

    @PutMapping("/{id}/cancel")
    public ResponseEntity<CreditCustomerCommitmentDTO> cancel(

            @PathVariable Long id,

            @RequestParam Long tenantId,

            @RequestParam Long branchId) {

        return ResponseEntity.ok(
                service.cancel(
                        id,
                        tenantId,
                        branchId
                )
        );
    }

    // =========================================================
    // RECORD PAYMENT AGAINST COMMITMENT
    // =========================================================

    @PostMapping("/{id}/payment")
    public ResponseEntity<CreditCustomerCommitmentDTO>
    recordPayment(

            @PathVariable Long id,

            @RequestParam Long tenantId,

            @RequestParam Long branchId,

            @RequestParam BigDecimal amount) {

        return ResponseEntity.ok(
                service.recordPayment(
                        id,
                        tenantId,
                        branchId,
                        amount
                )
        );
    }

    // =========================================================
    // PENDING
    // =========================================================

    @GetMapping("/pending")
    public ResponseEntity<List<CreditCustomerCommitmentDTO>>
    getPending(

            @RequestParam Long tenantId,

            @RequestParam Long branchId) {

        return ResponseEntity.ok(
                service.getPendingCommitments(
                        tenantId,
                        branchId
                )
        );
    }

    // =========================================================
    // OVERDUE
    // =========================================================

    @GetMapping("/overdue")
    public ResponseEntity<List<CreditCustomerCommitmentDTO>>
    getOverdue(

            @RequestParam Long tenantId,

            @RequestParam Long branchId) {

        return ResponseEntity.ok(
                service.getOverdueCommitments(
                        tenantId,
                        branchId
                )
        );
    }
}