package com.pms.controller;

import com.pms.dto.CreditTransactionDTO;
import com.pms.service.CreditTransactionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@Tag(name = "Credit Transaction", description = "Credit transaction and payment tracking")
@RequestMapping("/api/credit-transactions")
public class CreditTransactionController {

    @Autowired
    private CreditTransactionService creditTransactionService;

    @Operation(summary = "Record credit sale")
    @PostMapping("/sale")
    public ResponseEntity<CreditTransactionDTO> recordSale(@RequestBody CreditTransactionDTO transactionDTO) {
        return ResponseEntity.ok(creditTransactionService.recordSale(transactionDTO));
    }

    @Operation(summary = "Record payment")
    @PostMapping("/payment")
    public ResponseEntity<CreditTransactionDTO> recordPayment(@RequestBody CreditTransactionDTO transactionDTO) {
        return ResponseEntity.ok(creditTransactionService.recordPayment(transactionDTO));
    }

    @Operation(summary = "Record adjustment")
    @PostMapping("/adjustment")
    public ResponseEntity<CreditTransactionDTO> recordAdjustment(@RequestBody CreditTransactionDTO transactionDTO) {
        return ResponseEntity.ok(creditTransactionService.recordAdjustment(transactionDTO));
    }

    @Operation(summary = "Get transaction by ID")
    @GetMapping("/{id}")
    public ResponseEntity<CreditTransactionDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(creditTransactionService.getById(id));
    }

    @Operation(summary = "Get all transactions")
    @GetMapping
    public ResponseEntity<List<CreditTransactionDTO>> getAll() {
        return ResponseEntity.ok(creditTransactionService.getAll());
    }

    @Operation(summary = "Get transactions by customer")
    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<CreditTransactionDTO>> getByCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(creditTransactionService.getByCustomer(customerId));
    }

    @Operation(summary = "Get transactions by date range")
    @GetMapping("/customer/{customerId}/range")
    public ResponseEntity<List<CreditTransactionDTO>> getByDateRange(
            @PathVariable Long customerId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        return ResponseEntity.ok(creditTransactionService.getByDateRange(customerId, startDate, endDate));
    }

    @Operation(summary = "Delete transaction")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTransaction(@PathVariable Long id) {
        creditTransactionService.deleteTransaction(id);
        return ResponseEntity.ok().build();
    }
}
