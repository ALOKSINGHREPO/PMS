package com.pms.MapStructMapper;

import org.springframework.stereotype.Component;

import com.pms.dto.DispenserTankMappingDTO;
import com.pms.entity.DispenserTankMappingEntity;

@Component
public class DispenserTankMappingMapper {

    public DispenserTankMappingDTO toDTO(DispenserTankMappingEntity entity) {
        if (entity == null) {
            return null;
        }

        DispenserTankMappingDTO dto = new DispenserTankMappingDTO();
        
        dto.setId(entity.getId());
        dto.setTenantId(entity.getTenantId());
        dto.setBranchId(entity.getBranchId());
        dto.setFuelType(entity.getFuelType());
        dto.setStatus(entity.getStatus());

        // Map dispenser fields
        if (entity.getDispenser() != null) {
            dto.setDispenserId(entity.getDispenser().getId());
            dto.setDispenserName(entity.getDispenser().getName());
            dto.setLocation(entity.getDispenser().getLocation());
        }

        // Map tank fields
        if (entity.getTank() != null) {
            dto.setTankId(entity.getTank().getId());
            dto.setTankName(entity.getTank().getTankName());
            dto.setTankCapacity(entity.getTank().getCapacity());
        }

        // Map nozzle fields
        if (entity.getNozzle() != null) {
            dto.setNozzleId(entity.getNozzle().getId());
            dto.setNozzleName(entity.getNozzle().getNozzleName());
            dto.setNozzleNumber(entity.getNozzle().getNozzleNumber());
        }

        return dto;
    }
}