package com.pms.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pms.dto.TankReconciliationDTO;
import com.pms.service.TankReconciliationService;

@RestController
@RequestMapping("/api/tank-reconciliation")
public class TankReconciliationController {

    @Autowired
    private TankReconciliationService service;


    // =========================================================
    // CREATE
    // =========================================================

    @PostMapping
    public ResponseEntity<TankReconciliationDTO> create(
            @RequestBody TankReconciliationDTO dto) {

        return ResponseEntity.ok(
                service.create(dto)
        );
    }


    // =========================================================
    // GET BY ID
    // =========================================================

    @GetMapping("/{tenantId}/{branchId}/{id}")
    public ResponseEntity<TankReconciliationDTO> getById(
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
    // GET BY DATE
    // =========================================================

    @GetMapping("/{tenantId}/{branchId}/date/{reconciliationDate}")
    public ResponseEntity<List<TankReconciliationDTO>> getByDate(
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
    // GET BY TANK
    // =========================================================

    @GetMapping("/{tenantId}/{branchId}/tank/{tankId}")
    public ResponseEntity<List<TankReconciliationDTO>> getByTank(
            @PathVariable Long tenantId,
            @PathVariable Long branchId,
            @PathVariable Long tankId) {

        return ResponseEntity.ok(
                service.getByTank(
                        tenantId,
                        branchId,
                        tankId
                )
        );
    }



   @GetMapping
        public ResponseEntity<List<TankReconciliationDTO>> getAll(
                @RequestParam Long tenantId,
                @RequestParam Long branchId) {

        return ResponseEntity.ok(
                service.getAll(
                        tenantId,
                        branchId
                )
        );
        }


    // =========================================================
    // UPDATE
    // =========================================================

    @PutMapping("/{tenantId}/{branchId}/{id}")
    public ResponseEntity<TankReconciliationDTO> update(
            @PathVariable Long tenantId,
            @PathVariable Long branchId,
            @PathVariable Long id,
            @RequestBody TankReconciliationDTO dto) {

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