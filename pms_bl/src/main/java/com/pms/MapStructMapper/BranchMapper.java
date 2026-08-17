package com.pms.MapStructMapper;

import java.util.List;

import org.mapstruct.Mapper;

import com.pms.dto.BranchDetailsDTO;
import com.pms.entity.BranchDetailsEntity;

@Mapper(componentModel = "spring", unmappedTargetPolicy = org.mapstruct.ReportingPolicy.IGNORE)
public interface BranchMapper {

    BranchDetailsDTO toDto(BranchDetailsEntity entity);

    BranchDetailsEntity toEntity(BranchDetailsDTO dto);

    List<BranchDetailsDTO> toDtoList(List<BranchDetailsEntity> entities);

    List<BranchDetailsEntity> toEntityList(List<BranchDetailsDTO> dtos);
}

