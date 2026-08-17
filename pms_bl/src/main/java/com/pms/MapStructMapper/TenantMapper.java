package com.pms.MapStructMapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.factory.Mappers;

import com.pms.dto.TenantDetailsDTO;
import com.pms.entity.TenantDetailsEntity;

@Mapper(componentModel = "spring")
public interface TenantMapper {

	TenantMapper INSTANCE = Mappers.getMapper(TenantMapper.class);

	TenantDetailsEntity toEntity(TenantDetailsDTO dto);

	TenantDetailsDTO toDto(TenantDetailsEntity entity);

	// MapStruct automatically supports List mapping
	List<TenantDetailsDTO> toDtoList(List<TenantDetailsEntity> entities);

	List<TenantDetailsEntity> toEntityList(List<TenantDetailsDTO> dtos);

}
