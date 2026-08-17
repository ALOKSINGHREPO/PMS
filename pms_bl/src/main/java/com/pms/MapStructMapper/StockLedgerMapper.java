package com.pms.MapStructMapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.factory.Mappers;
import com.pms.dto.StockLedgerDTO;
import com.pms.entity.StockLedgerEntity;

@Mapper(componentModel = "spring")
public interface StockLedgerMapper {

	StockLedgerMapper INSTANCE = Mappers.getMapper(StockLedgerMapper.class);

    StockLedgerEntity toEntity(StockLedgerDTO dto);

    StockLedgerDTO toDto(StockLedgerEntity entity);
    
    // MapStruct automatically supports List mapping
    List<StockLedgerDTO> toDtoList(List<StockLedgerEntity> entities);

    List<StockLedgerEntity> toEntityList(List<StockLedgerDTO> dto);
    
}


