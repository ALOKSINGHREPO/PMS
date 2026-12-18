package com.pms.MapStructMapper;

import org.springframework.stereotype.Component;

import com.pms.dto.DispenserReconciliationDTO;
import com.pms.entity.DispenserReconciliationEntity;

@Component
public class DispenserReconciliationMapper {

    // =========================================================
    // ENTITY -> DTO
    // =========================================================

    public DispenserReconciliationDTO toDTO(
            DispenserReconciliationEntity entity) {

        if (entity == null) {
            return null;
        }

        DispenserReconciliationDTO dto =
                new DispenserReconciliationDTO();

        dto.setId(entity.getId());

        dto.setTenantId(
                entity.getTenantId()
        );

        dto.setBranchId(
                entity.getBranchId()
        );

        dto.setDispenserId(
                entity.getDispenserId()
        );

        dto.setNozzleId(
                entity.getNozzleId()
        );

        dto.setFuelTypeId(
                entity.getFuelTypeId()
        );

        dto.setReconciliationDate(
                entity.getReconciliationDate()
        );

        dto.setOpeningMeter(
                entity.getOpeningMeter()
        );

        dto.setClosingMeter(
                entity.getClosingMeter()
        );

        dto.setDispenserLitres(
                entity.getDispenserLitres()
        );

        dto.setExpectedSalesAmount(
                entity.getExpectedSalesAmount()
        );

        dto.setCashCollected(
                entity.getCashCollected()
        );

        dto.setUpiCollected(
                entity.getUpiCollected()
        );

        dto.setCardCollected(
                entity.getCardCollected()
        );

        dto.setCreditCollected(
                entity.getCreditCollected()
        );

        dto.setTotalCollected(
                entity.getTotalCollected()
        );

        dto.setDifferenceAmount(
                entity.getDifferenceAmount()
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

    public DispenserReconciliationEntity toEntity(
            DispenserReconciliationDTO dto) {

        if (dto == null) {
            return null;
        }

        DispenserReconciliationEntity entity =
                new DispenserReconciliationEntity();

        entity.setTenantId(
                dto.getTenantId()
        );

        entity.setBranchId(
                dto.getBranchId()
        );

        entity.setDispenserId(
                dto.getDispenserId()
        );

        entity.setNozzleId(
                dto.getNozzleId()
        );

        entity.setFuelTypeId(
                dto.getFuelTypeId()
        );

        entity.setReconciliationDate(
                dto.getReconciliationDate()
        );

        entity.setOpeningMeter(
                dto.getOpeningMeter()
        );

        entity.setClosingMeter(
                dto.getClosingMeter()
        );

        entity.setDispenserLitres(
                dto.getDispenserLitres()
        );

        entity.setExpectedSalesAmount(
                dto.getExpectedSalesAmount()
        );

        entity.setCashCollected(
                dto.getCashCollected()
        );

        entity.setUpiCollected(
                dto.getUpiCollected()
        );

        entity.setCardCollected(
                dto.getCardCollected()
        );

        entity.setCreditCollected(
                dto.getCreditCollected()
        );

        entity.setTotalCollected(
                dto.getTotalCollected()
        );

        entity.setDifferenceAmount(
                dto.getDifferenceAmount()
        );

        entity.setNotes(
                dto.getNotes()
        );

        return entity;
    }
}