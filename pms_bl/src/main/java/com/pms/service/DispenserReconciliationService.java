
package com.pms.service;

import java.time.LocalDate;
import java.util.List;

import com.pms.dto.DispenserReconciliationDTO;

public interface DispenserReconciliationService {

    // =========================================================
    // CREATE
    // =========================================================

    DispenserReconciliationDTO create(
            DispenserReconciliationDTO dto
    );


    // =========================================================
    // GET BY ID
    // =========================================================

    DispenserReconciliationDTO getById(
            Long tenantId,
            Long branchId,
            Long id
    );


    // =========================================================
    // GET ALL
    // =========================================================

    List<DispenserReconciliationDTO> getAll(
            Long tenantId,
            Long branchId
    );


    // =========================================================
    // GET BY DATE
    // =========================================================

    List<DispenserReconciliationDTO> getByDate(
            Long tenantId,
            Long branchId,
            LocalDate reconciliationDate
    );


    // =========================================================
    // UPDATE
    // =========================================================

    DispenserReconciliationDTO update(
            Long tenantId,
            Long branchId,
            Long id,
            DispenserReconciliationDTO dto
    );


    // =========================================================
    // DELETE
    // =========================================================

    void delete(
            Long tenantId,
            Long branchId,
            Long id
    );
}

