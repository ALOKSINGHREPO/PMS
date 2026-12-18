package com.pms.MapStructMapper;

import org.mapstruct.Mapper;

import com.pms.dto.FuelShiftPaymentSummaryDTO;
import com.pms.entity.FuelShiftPaymentSummaryEntity;

@Mapper(componentModel = "spring")
public interface FuelShiftPaymentSummaryMapper {

    FuelShiftPaymentSummaryDTO toDTO(
            FuelShiftPaymentSummaryEntity entity
    );

    FuelShiftPaymentSummaryEntity toEntity(
            FuelShiftPaymentSummaryDTO dto
    );
}