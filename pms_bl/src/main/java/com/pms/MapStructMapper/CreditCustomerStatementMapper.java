package com.pms.MapStructMapper;

import com.pms.dto.CreditCustomerStatementRowDTO;
import com.pms.entity.CreditTransactionEntity;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
public class CreditCustomerStatementMapper {

    public CreditCustomerStatementRowDTO toRowDTO(
            CreditTransactionEntity entity) {

        if (entity == null) {
            return null;
        }

        CreditCustomerStatementRowDTO dto =
                new CreditCustomerStatementRowDTO();

        dto.setId(entity.getId());

        dto.setTransactionDate(
                entity.getTransactionDate()
        );

        dto.setTransactionType(
                entity.getTransactionType()
        );

        dto.setAmount(
                entity.getAmount()
        );

        dto.setBalanceBefore(
                entity.getBalanceBefore()
        );

        dto.setBalanceAfter(
                entity.getBalanceAfter()
        );

        dto.setReferenceNo(
                entity.getReferenceNo()
        );

        dto.setRemarks(
                entity.getRemarks()
        );

        BigDecimal amount =
                entity.getAmount() != null
                        ? entity.getAmount()
                        : BigDecimal.ZERO;

        if ("CREDIT_SALE".equalsIgnoreCase(
                entity.getTransactionType())) {

            dto.setDebit(amount);
            dto.setCredit(BigDecimal.ZERO);

        } else if ("PAYMENT".equalsIgnoreCase(
                entity.getTransactionType())) {

            dto.setDebit(BigDecimal.ZERO);
            dto.setCredit(amount);

        } else {

            dto.setDebit(BigDecimal.ZERO);
            dto.setCredit(BigDecimal.ZERO);
        }

        return dto;
    }
}