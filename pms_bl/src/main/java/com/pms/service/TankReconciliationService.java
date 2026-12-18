package com.pms.service;

import java.time.LocalDate;
import java.util.List;

import com.pms.dto.TankReconciliationDTO;

public interface TankReconciliationService {

    TankReconciliationDTO create(
            TankReconciliationDTO dto
    );

    TankReconciliationDTO getById(
            Long tenantId,
            Long branchId,
            Long id
    );

    List<TankReconciliationDTO> getByDate(
            Long tenantId,
            Long branchId,
            LocalDate reconciliationDate
    );

    List<TankReconciliationDTO> getByTank(
            Long tenantId,
            Long branchId,
            Long tankId
    );

    TankReconciliationDTO update(
            Long tenantId,
            Long branchId,
            Long id,
            TankReconciliationDTO dto
    );

    List<TankReconciliationDTO> getAll(
        Long tenantId,
        Long branchId
        );

    void delete(
            Long tenantId,
            Long branchId,
            Long id
    );
}