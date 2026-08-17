package com.pms.MapStructMapper;

import java.util.List;
import java.util.Optional;

import org.mapstruct.Mapper;
import org.mapstruct.factory.Mappers;

import com.pms.dto.ProductSaleDTO;
import com.pms.entity.ProductSaleEntity;

@Mapper(componentModel = "spring") // VERY IMPORTANT for Spring to find it as a bean
public interface ProductSaleMapper {

	ProductSaleMapper INSTANCE = Mappers.getMapper(ProductSaleMapper.class);

	ProductSaleEntity toEntity(ProductSaleDTO dto);

	ProductSaleDTO toDto(ProductSaleEntity entity);

	// MapStruct automatically supports List mapping
	List<ProductSaleDTO> toDtoList(List<ProductSaleEntity> entities);

	List<ProductSaleEntity> toEntityList(List<ProductSaleEntity> dtos);

	ProductSaleDTO toDto(Optional<ProductSaleEntity> byId);
	
}
