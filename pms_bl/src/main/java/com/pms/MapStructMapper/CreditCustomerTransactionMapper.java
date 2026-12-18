package com.pms.MapStructMapper;

import com.pms.dto.CreditCustomerTransactionDTO;
import com.pms.entity.CreditCustomerTransactionEntity;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface CreditCustomerTransactionMapper {

    CreditCustomerTransactionDTO toDTO(
            CreditCustomerTransactionEntity entity);

    CreditCustomerTransactionEntity toEntity(
            CreditCustomerTransactionDTO dto);
}