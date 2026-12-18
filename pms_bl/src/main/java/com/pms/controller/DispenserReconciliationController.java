
package com.pms.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pms.dto.DispenserReconciliationDTO;
import com.pms.service.DispenserReconciliationService;

@RestController
@RequestMapping("/api/dispenser-reconciliation")
public class DispenserReconciliationController {

    @Autowired
    private DispenserReconciliationService service;


    // =========================================================
    // CREATE
    // =========================================================

    @PostMapping
    public ResponseEntity<DispenserReconciliationDTO> create(
            @RequestBody DispenserReconciliationDTO dto) {

        return ResponseEntity.ok(
                service.create(dto)
        );
    }


    // =========================================================
    // GET ALL
    // =========================================================

    @GetMapping("/{tenantId}/{branchId}")
    public ResponseEntity<List<DispenserReconciliationDTO>> getAll(
            @PathVariable Long tenantId,
            @PathVariable Long branchId) {

        return ResponseEntity.ok(
                service.getAll(
                        tenantId,
                        branchId
                )
        );
    }


    // =========================================================
    // GET BY DATE
    // =========================================================

    @GetMapping("/{tenantId}/{branchId}/date/{reconciliationDate}")
    public ResponseEntity<List<DispenserReconciliationDTO>> getByDate(
            @PathVariable Long tenantId,
            @PathVariable Long branchId,
            @PathVariable LocalDate reconciliationDate) {

        return ResponseEntity.ok(
                service.getByDate(
                        tenantId,
                        branchId,
                        reconciliationDate
                )
        );
    }


    // =========================================================
    // GET BY ID
    // =========================================================

    @GetMapping("/{tenantId}/{branchId}/{id}")
    public ResponseEntity<DispenserReconciliationDTO> getById(
            @PathVariable Long tenantId,
            @PathVariable Long branchId,
            @PathVariable Long id) {

        return ResponseEntity.ok(
                service.getById(
                        tenantId,
                        branchId,
                        id
                )
        );
    }


    // =========================================================
    // UPDATE
    // =========================================================

    @PutMapping("/{tenantId}/{branchId}/{id}")
    public ResponseEntity<DispenserReconciliationDTO> update(
            @PathVariable Long tenantId,
            @PathVariable Long branchId,
            @PathVariable Long id,
            @RequestBody DispenserReconciliationDTO dto) {

        return ResponseEntity.ok(
                service.update(
                        tenantId,
                        branchId,
                        id,
                        dto
                )
        );
    }


    // =========================================================
    // DELETE
    // =========================================================

    @DeleteMapping("/{tenantId}/{branchId}/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long tenantId,
            @PathVariable Long branchId,
            @PathVariable Long id) {

        service.delete(
                tenantId,
                branchId,
                id
        );

        return ResponseEntity.noContent().build();
    }
}

