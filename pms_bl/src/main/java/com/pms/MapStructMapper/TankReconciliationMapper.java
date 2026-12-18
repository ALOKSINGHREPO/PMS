
package com.pms.MapStructMapper;

import org.springframework.stereotype.Component;

import com.pms.dto.TankReconciliationDTO;
import com.pms.entity.TankReconciliationEntity;

@Component
public class TankReconciliationMapper {

    // =========================================================
    // ENTITY -> DTO
    // =========================================================

    public TankReconciliationDTO toDTO(
            TankReconciliationEntity entity) {

        if (entity == null) {
            return null;
        }

        TankReconciliationDTO dto =
                new TankReconciliationDTO();

        dto.setId(entity.getId());

        dto.setTenantId(
                entity.getTenantId()
        );

        dto.setBranchId(
                entity.getBranchId()
        );

        dto.setTankId(
                entity.getTankId()
        );

        dto.setReconciliationDate(
                entity.getReconciliationDate()
        );

        dto.setOpeningStock(
                entity.getOpeningStock()
        );

        dto.setPurchases(
                entity.getPurchases()
        );

        dto.setDispenserLitres(
                entity.getDispenserLitres()
        );

        dto.setExpectedClosingStock(
                entity.getExpectedClosingStock()
        );

        dto.setActualClosingStock(
                entity.getActualClosingStock()
        );

        dto.setVarianceLitres(
                entity.getVarianceLitres()
        );

        dto.setVariancePercentage(
                entity.getVariancePercentage()
        );

        dto.setStatus(
                entity.getStatus()
        );

        dto.setNotes(
                entity.getNotes()
        );

        dto.setCreatedAt(
                entity.getCreatedAt()
        );

        dto.setUpdatedAt(
                entity.getUpdatedAt()
        );

        return dto;
    }


    // =========================================================
    // DTO -> ENTITY
    // =========================================================
    //
    // Calculated fields are intentionally NOT mapped here:
    //
    // expectedClosingStock
    // varianceLitres
    // variancePercentage
    // status
    //
    // These are calculated by TankReconciliationServiceImpl.
    // =========================================================

    public TankReconciliationEntity toEntity(
            TankReconciliationDTO dto) {

        if (dto == null) {
            return null;
        }

        TankReconciliationEntity entity =
                new TankReconciliationEntity();

        entity.setTenantId(
                dto.getTenantId()
        );

        entity.setBranchId(
                dto.getBranchId()
        );

        entity.setTankId(
                dto.getTankId()
        );

        entity.setReconciliationDate(
                dto.getReconciliationDate()
        );

        entity.setOpeningStock(
                dto.getOpeningStock()
        );

        entity.setPurchases(
                dto.getPurchases()
        );

        entity.setDispenserLitres(
                dto.getDispenserLitres()
        );

        entity.setActualClosingStock(
                dto.getActualClosingStock()
        );

        entity.setNotes(
                dto.getNotes()
        );

        return entity;
    }


    // =========================================================
    // UPDATE EXISTING ENTITY FROM DTO
    // =========================================================
    //
    // Useful for update().
    // Does NOT change:
    //
    // id
    // tenantId
    // branchId
    // calculated fields
    // createdAt
    // updatedAt
    //
    // calculated fields are recalculated by service.
    // =========================================================

    public void updateEntity(
            TankReconciliationDTO dto,
            TankReconciliationEntity entity) {

        if (dto == null || entity == null) {
            return;
        }

        entity.setTankId(
                dto.getTankId()
        );

        entity.setReconciliationDate(
                dto.getReconciliationDate()
        );

        entity.setOpeningStock(
                dto.getOpeningStock()
        );

        entity.setPurchases(
                dto.getPurchases()
        );

        entity.setDispenserLitres(
                dto.getDispenserLitres()
        );

        entity.setActualClosingStock(
                dto.getActualClosingStock()
        );

        entity.setNotes(
                dto.getNotes()
        );
    }
}

