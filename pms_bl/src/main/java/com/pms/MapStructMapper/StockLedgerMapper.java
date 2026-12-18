package com.pms.MapStructMapper;

import java.util.List;

import org.mapstruct.Mapper;

import com.pms.dto.StockLedgerDTO;
import com.pms.entity.StockLedgerEntity;
import com.pms.utility.StockTransactionType;

@Mapper(componentModel = "spring")
public interface StockLedgerMapper {

    StockLedgerEntity toEntity(StockLedgerDTO dto);

    StockLedgerDTO toDto(StockLedgerEntity entity);

    List<StockLedgerDTO> toDtoList(List<StockLedgerEntity> entities);

    List<StockLedgerEntity> toEntityList(List<StockLedgerDTO> dto);

    default String mapTransactionType(StockTransactionType transactionType) {
        return transactionType != null
                ? transactionType.name()
                : null;
    }

    default StockTransactionType mapTransactionType(String transactionType) {
        return transactionType != null
                ? StockTransactionType.valueOf(transactionType)
                : null;
    }
}