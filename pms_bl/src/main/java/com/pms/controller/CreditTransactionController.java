package com.pms.controller;

import com.pms.dto.CreditSaleRequestDTO;
import com.pms.dto.CreditTransactionDTO;
import com.pms.service.CreditTransactionService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/credit-transactions")
@CrossOrigin
public class CreditTransactionController {

    private final CreditTransactionService service;

    public CreditTransactionController(
            CreditTransactionService service) {

        this.service = service;
    }

    // =========================================================
    // CREDIT SALE
    // =========================================================

        @PostMapping("/credit-sale")
        public ResponseEntity<CreditTransactionDTO> createCreditSale(
                @RequestBody CreditSaleRequestDTO request) {

        return ResponseEntity.ok(
                service.createCreditSale(
                        request.getTenantId(),
                        request.getBranchId(),
                        request.getCustomerId(),
                        request.getAmount(),
                        request.getReferenceNo(),
                        request.getRemarks()
                )
        );
        }

    // =========================================================
    // PAYMENT
    // =========================================================

    @PostMapping("/payment")
        public ResponseEntity<CreditTransactionDTO> createPayment(
                @RequestBody CreditTransactionDTO request) {

        return ResponseEntity.ok(
                service.createPayment(
                        request.getTenantId(),
                        request.getBranchId(),
                        request.getCustomerId(),
                        request.getAmount(),
                        request.getReferenceNo(),
                        request.getRemarks()
                )
        );
        }         

    // =========================================================
    // CUSTOMER HISTORY
    // =========================================================

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<CreditTransactionDTO>>
    getCustomerHistory(

            @PathVariable Long customerId,
            @RequestParam Long tenantId,
            @RequestParam Long branchId) {

        return ResponseEntity.ok(
                service.getCustomerHistory(
                        customerId,
                        tenantId,
                        branchId
                )
        );
    }
}