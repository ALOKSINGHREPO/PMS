package com.pms.MapStructMapper;

import org.mapstruct.Mapper;

import com.pms.dto.FuelDispenserDTO;
import com.pms.entity.FuelDispenserEntity;

@Mapper(componentModel = "spring")
public interface FuelDispenserMapper {

    FuelDispenserDTO toDTO(FuelDispenserEntity entity);

    FuelDispenserEntity toEntity(FuelDispenserDTO dto);
}