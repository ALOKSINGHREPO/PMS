package com.pms.controller;

import com.pms.dto.CreditCustomerDTO;
import com.pms.service.CreditCustomerService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/credit-customers")
@CrossOrigin
public class CreditCustomerController {

    private final CreditCustomerService service;

    public CreditCustomerController(
            CreditCustomerService service) {

        this.service = service;
    }

    // =========================================================
    // CREATE CUSTOMER
    // =========================================================

    @PostMapping
    public ResponseEntity<CreditCustomerDTO> create(
            @RequestBody CreditCustomerDTO dto) {

        return ResponseEntity.ok(
                service.create(dto)
        );
    }

    // =========================================================
    // UPDATE CUSTOMER
    // =========================================================

    @PutMapping("/{id}")
    public ResponseEntity<CreditCustomerDTO> update(
            @PathVariable Long id,
            @RequestBody CreditCustomerDTO dto) {

        return ResponseEntity.ok(
                service.update(id, dto)
        );
    }

    // =========================================================
    // GET CUSTOMER BY ID
    // =========================================================

    @GetMapping("/{id}")
    public ResponseEntity<CreditCustomerDTO> getById(
            @PathVariable Long id) {

        return service.getById(id)
                .map(ResponseEntity::ok)
                .orElse(
                        ResponseEntity.notFound().build()
                );
    }

    // =========================================================
    // GET CUSTOMERS BY TENANT + BRANCH
    // =========================================================

    @GetMapping
    public ResponseEntity<List<CreditCustomerDTO>>
    getByTenantAndBranch(
            @RequestParam Long tenantId,
            @RequestParam Long branchId) {

        return ResponseEntity.ok(
                service.getByTenantAndBranch(
                        tenantId,
                        branchId
                )
        );
    }

    // =========================================================
    // DELETE CUSTOMER
    // =========================================================

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id) {

        service.delete(id);

        return ResponseEntity.noContent().build();
    }

    // =========================================================
    // BALANCE
    // =========================================================

    @GetMapping("/{customerId}/balance")
    public ResponseEntity<BigDecimal> balance(
            @RequestParam Long tenantId,
            @RequestParam Long branchId,
            @PathVariable Long customerId) {

        return ResponseEntity.ok(
                service.getOutstandingBalance(
                        tenantId,
                        branchId,
                        customerId
                )
        );
    }

    // =========================================================
    // CREDIT CHECK
    // =========================================================

    @GetMapping("/{customerId}/can-credit")
    public ResponseEntity<Boolean> canCredit(
            @RequestParam Long tenantId,
            @RequestParam Long branchId,
            @PathVariable Long customerId,
            @RequestParam BigDecimal amount) {

        return ResponseEntity.ok(
                service.canMakeCreditSale(
                        tenantId,
                        branchId,
                        customerId,
                        amount
                )
        );
    }
}