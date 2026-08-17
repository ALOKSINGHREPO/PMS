package com.pms.MapStructMapper;

import org.mapstruct.Mapper;

import com.pms.dto.FuelSaleDTO;
import com.pms.entity.FuelSaleEntity;

import java.util.List;

@Mapper(componentModel = "spring") // VERY IMPORTANT for Spring to find it as a bean
public interface FuelSaleMapper {

    FuelSaleEntity toEntity(FuelSaleDTO dto);

    FuelSaleDTO toDto(FuelSaleEntity entity);

    List<FuelSaleDTO> toDtoList(List<FuelSaleEntity> entities);
}
