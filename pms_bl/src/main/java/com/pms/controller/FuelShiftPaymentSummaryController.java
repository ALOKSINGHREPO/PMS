package com.pms.controller;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pms.dto.FuelShiftPaymentSummaryDTO;
import com.pms.service.FuelShiftPaymentSummaryService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/fuel-shift-payment-summary")
@Tag(
    name = "Fuel Shift Payment Summary",
    description = "Fuel Shift Payment Summary Management API"
)
public class FuelShiftPaymentSummaryController {

    @Autowired
    private FuelShiftPaymentSummaryService paymentSummaryService;


    // ==========================================================
    // GET PAYMENT SUMMARY FOR A SHIFT
    // ==========================================================

    @GetMapping("/{tenantId}/{branchId}/{shiftId}")
    @Operation(
        summary = "Get payment summary for a fuel shift"
    )
    public ResponseEntity<FuelShiftPaymentSummaryDTO> getPaymentSummary(
            @PathVariable Long tenantId,
            @PathVariable Long branchId,
            @PathVariable Long shiftId) {

        Optional<FuelShiftPaymentSummaryDTO> summary =
                paymentSummaryService.getByShiftId(
                        tenantId,
                        branchId,
                        shiftId
                );

        return summary
                .map(ResponseEntity::ok)
                .orElseGet(
                        () -> ResponseEntity.notFound().build()
                );
    }
}