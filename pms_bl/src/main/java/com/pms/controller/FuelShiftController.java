package com.pms.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pms.dto.FuelShiftDTO;
import com.pms.dto.FuelShiftPaymentSummaryDTO;
import com.pms.service.FuelShiftService;

@RestController
@RequestMapping("/api/fuel-shift")
public class FuelShiftController {

    @Autowired
    private FuelShiftService fuelShiftService;


    // ==========================================================
    // GET ALL SHIFTS
    // ==========================================================

    @GetMapping
    public ResponseEntity<List<FuelShiftDTO>> getShifts(
            @RequestParam Long tenantId,
            @RequestParam Long branchId) {

        return ResponseEntity.ok(
                fuelShiftService.getShifts(
                        tenantId,
                        branchId
                )
        );
    }


    // ==========================================================
    // GET ONE SHIFT
    // ==========================================================

    @GetMapping("/{tenantId}/{branchId}/{id}")
    public ResponseEntity<FuelShiftDTO> getById(
            @PathVariable Long tenantId,
            @PathVariable Long branchId,
            @PathVariable Long id) {

        return ResponseEntity.ok(
                fuelShiftService.getById(
                        tenantId,
                        branchId,
                        id
                )
        );
    }


    // ==========================================================
    // START SHIFT
    // ==========================================================

    @PostMapping
    public ResponseEntity<FuelShiftDTO> startShift(
            @RequestBody FuelShiftDTO dto) {

        return ResponseEntity.ok(
                fuelShiftService.startShift(dto)
        );
    }


    // ==========================================================
    // CLOSE SHIFT
    // ==========================================================

    @PutMapping("/{tenantId}/{branchId}/{shiftId}/close")
    public ResponseEntity<FuelShiftDTO> closeShift(
            @PathVariable Long tenantId,
            @PathVariable Long branchId,
            @PathVariable Long shiftId,
            @RequestBody FuelShiftDTO dto) {

        return ResponseEntity.ok(
                fuelShiftService.closeShift(
                        tenantId,
                        branchId,
                        shiftId,
                        dto.getClosingMeter(),
                        dto.getNotes(),
                        dto.getExpectedSalesAmount(),
                        dto.getCashCollected(),
                        dto.getUpiCollected(),
                        dto.getCardCollected(),
                        dto.getCreditCollected()
                )
        );
    }
}