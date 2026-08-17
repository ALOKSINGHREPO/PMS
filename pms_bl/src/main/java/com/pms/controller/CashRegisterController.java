package com.pms.controller;

import com.pms.dto.CashRegisterDTO;
import com.pms.service.CashRegisterService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@Tag(name = "Cash Register", description = "Daily cash register management")
@RequestMapping("/api/cash-register")
public class CashRegisterController {

    @Autowired
    private CashRegisterService cashRegisterService;

    @Operation(summary = "Open new cash register")
    @PostMapping("/open")
    public ResponseEntity<CashRegisterDTO> openRegister(@RequestBody CashRegisterDTO registerDTO) {
        return ResponseEntity.ok(cashRegisterService.openRegister(registerDTO));
    }

    @Operation(summary = "Update cash register")
    @PutMapping("/{id}")
    public ResponseEntity<CashRegisterDTO> updateRegister(
            @PathVariable Long id, 
            @RequestBody CashRegisterDTO registerDTO) {
        return ResponseEntity.ok(cashRegisterService.updateRegister(id, registerDTO));
    }

    @Operation(summary = "Close cash register")
    @PostMapping("/{id}/close")
    public ResponseEntity<CashRegisterDTO> closeRegister(
            @PathVariable Long id, 
            @RequestBody CashRegisterDTO registerDTO) {
        return ResponseEntity.ok(cashRegisterService.closeRegister(id, registerDTO));
    }

    @Operation(summary = "Get register by ID")
    @GetMapping("/{id}")
    public ResponseEntity<CashRegisterDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(cashRegisterService.getById(id));
    }

    @Operation(summary = "Get today's register")
    @GetMapping("/today")
    public ResponseEntity<CashRegisterDTO> getTodayRegister(
            @RequestParam Long branchId,
            @RequestParam Long staffId) {
        return ResponseEntity.ok(cashRegisterService.getTodayRegister(branchId, staffId));
    }

    @Operation(summary = "Get all registers")
    @GetMapping
    public ResponseEntity<List<CashRegisterDTO>> getAll() {
        return ResponseEntity.ok(cashRegisterService.getAll());
    }

    @Operation(summary = "Get registers by branch")
    @GetMapping("/branch/{branchId}")
    public ResponseEntity<List<CashRegisterDTO>> getByBranch(@PathVariable Long branchId) {
        return ResponseEntity.ok(cashRegisterService.getByBranch(branchId));
    }

    @Operation(summary = "Get registers by date range")
    @GetMapping("/branch/{branchId}/range")
    public ResponseEntity<List<CashRegisterDTO>> getByDateRange(
            @PathVariable Long branchId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(cashRegisterService.getByDateRange(branchId, startDate, endDate));
    }

    @Operation(summary = "Delete cash register")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRegister(@PathVariable Long id) {
        cashRegisterService.deleteRegister(id);
        return ResponseEntity.ok().build();
    }
}
