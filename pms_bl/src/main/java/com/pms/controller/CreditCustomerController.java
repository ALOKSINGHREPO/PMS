package com.pms.controller;

import com.pms.dto.CreditCustomerDTO;
import com.pms.service.CreditCustomerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;

@RestController
@Tag(name = "Credit Customer", description = "Credit customer management")
@RequestMapping("/api/credit-customers")
public class CreditCustomerController {

    @Autowired
    private CreditCustomerService creditCustomerService;

    @Operation(summary = "Create new credit customer")
    @PostMapping
    public ResponseEntity<CreditCustomerDTO> createCustomer(@RequestBody CreditCustomerDTO customerDTO) {
        return ResponseEntity.ok(creditCustomerService.createCustomer(customerDTO));
    }

    @Operation(summary = "Update credit customer")
    @PutMapping("/{id}")
    public ResponseEntity<CreditCustomerDTO> updateCustomer(
            @PathVariable Long id, 
            @RequestBody CreditCustomerDTO customerDTO) {
        return ResponseEntity.ok(creditCustomerService.updateCustomer(id, customerDTO));
    }

    @Operation(summary = "Get customer by ID")
    @GetMapping("/{id}")
    public ResponseEntity<CreditCustomerDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(creditCustomerService.getById(id));
    }

    @Operation(summary = "Get customer by code")
    @GetMapping("/code/{customerCode}")
    public ResponseEntity<CreditCustomerDTO> getByCustomerCode(@PathVariable String customerCode) {
        return ResponseEntity.ok(creditCustomerService.getByCustomerCode(customerCode));
    }

    @Operation(summary = "Get all customers")
    @GetMapping
    public ResponseEntity<List<CreditCustomerDTO>> getAll() {
        return ResponseEntity.ok(creditCustomerService.getAll());
    }

    @Operation(summary = "Get customers by branch")
    @GetMapping("/branch/{branchId}")
    public ResponseEntity<List<CreditCustomerDTO>> getByBranch(@PathVariable Long branchId) {
        return ResponseEntity.ok(creditCustomerService.getByBranch(branchId));
    }

    @Operation(summary = "Update outstanding balance")
    @PostMapping("/{id}/balance")
    public ResponseEntity<CreditCustomerDTO> updateOutstandingBalance(
            @PathVariable Long id,
            @RequestParam BigDecimal amount) {
        return ResponseEntity.ok(creditCustomerService.updateOutstandingBalance(id, amount));
    }

    @Operation(summary = "Delete credit customer")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteCustomer(@PathVariable Long id) {
        creditCustomerService.deleteCustomer(id);
        return ResponseEntity.ok().build();
    }
}
