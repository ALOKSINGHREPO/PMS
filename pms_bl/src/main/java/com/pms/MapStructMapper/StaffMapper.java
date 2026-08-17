package com.pms.MapStructMapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.mapstruct.factory.Mappers;

import com.pms.dto.StaffDetailsDTO;
import com.pms.entity.StaffDetailsEntity;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface StaffMapper {

    StaffMapper INSTANCE = Mappers.getMapper(StaffMapper.class);

    StaffDetailsEntity toEntity(StaffDetailsDTO dto);

    StaffDetailsDTO toDto(StaffDetailsEntity entity);
    
    // MapStruct automatically supports List mapping
    List<StaffDetailsDTO> toDtoList(List<StaffDetailsEntity> entities);

    List<StaffDetailsEntity> toEntityList(List<StaffDetailsDTO> dtos);
    
}



