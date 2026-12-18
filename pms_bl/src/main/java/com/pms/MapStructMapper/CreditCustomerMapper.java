package com.pms.MapStructMapper;

import com.pms.dto.CreditCustomerDTO;
import com.pms.entity.CreditCustomerEntity;

import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface CreditCustomerMapper {

    CreditCustomerDTO toDTO(
            CreditCustomerEntity entity);

    CreditCustomerEntity toEntity(
            CreditCustomerDTO dto);
}