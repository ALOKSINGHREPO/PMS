package com.pms.MapStructMapper;

import java.util.List;
import org.mapstruct.Mapper;
import com.pms.dto.FuelPriceHistoryDTO;
import com.pms.entity.FuelPriceHistoryEntity;

@Mapper(componentModel = "spring") // VERY IMPORTANT for Spring to find it as a bean
public interface FuelPriceHistoryMapper {

    FuelPriceHistoryEntity toEntity(FuelPriceHistoryDTO dto);

    FuelPriceHistoryDTO toDto(FuelPriceHistoryEntity entity);

    List<FuelPriceHistoryDTO> toDtoList(List<FuelPriceHistoryEntity> entities);
}
