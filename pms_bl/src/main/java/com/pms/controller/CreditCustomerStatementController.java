package com.pms.controller;

import com.pms.dto.CreditCustomerStatementDTO;
import com.pms.service.CreditCustomerStatementService;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/api/credit-customer-statements")
@CrossOrigin
public class CreditCustomerStatementController {

    private final CreditCustomerStatementService statementService;

    public CreditCustomerStatementController(
            CreditCustomerStatementService statementService) {

        this.statementService = statementService;
    }

    // =========================================================
    // GET CUSTOMER STATEMENT
    // =========================================================

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<CreditCustomerStatementDTO>
    getCustomerStatement(

            @RequestParam Long tenantId,

            @RequestParam Long branchId,

            @PathVariable Long customerId,

            @RequestParam(required = false)
            @DateTimeFormat(
                    iso = DateTimeFormat.ISO.DATE
            )
            LocalDate fromDate,

            @RequestParam(required = false)
            @DateTimeFormat(
                    iso = DateTimeFormat.ISO.DATE
            )
            LocalDate toDate) {

        return ResponseEntity.ok(
                statementService.getStatement(
                        customerId,
                        tenantId,
                        branchId,
                        fromDate,
                        toDate
                )
        );
    }
}