package com.pms.controller;

import com.pms.dto.PaymentCommitmentDTO;
import com.pms.service.PaymentCommitmentService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/payment-commitments")
public class PaymentCommitmentController {

    @Autowired
    private PaymentCommitmentService service;

    // =====================================================
    // CREATE COMMITMENT
    // =====================================================

    @PostMapping("/{tenantId}/{branchId}")
    public ResponseEntity<PaymentCommitmentDTO> create(
            @PathVariable Long tenantId,
            @PathVariable Long branchId,
            @RequestBody PaymentCommitmentDTO dto) {

        return ResponseEntity.ok(
                service.create(
                        tenantId,
                        branchId,
                        dto
                )
        );
    }

    // =====================================================
    // ALL
    // =====================================================

    @GetMapping
    public ResponseEntity<List<PaymentCommitmentDTO>> getAll(
            @RequestParam Long tenantId,
            @RequestParam Long branchId) {

        return ResponseEntity.ok(
                service.getAll(
                        tenantId,
                        branchId
                )
        );
    }

    // =====================================================
    // ALERTS
    // =====================================================

    @GetMapping("/alerts")
    public ResponseEntity<List<PaymentCommitmentDTO>>
    getAlerts(
            @RequestParam Long tenantId,
            @RequestParam Long branchId,
            @RequestParam(defaultValue = "3")
            int daysAhead) {

        return ResponseEntity.ok(
                service.getAlerts(
                        tenantId,
                        branchId,
                        daysAhead
                )
        );
    }
}