package com.pms.MapStructMapper;

import com.pms.dto.CreditCustomerCommitmentDTO;
import com.pms.entity.CreditCustomerCommitmentEntity;
import org.springframework.stereotype.Component;

@Component
public class CreditCustomerCommitmentMapper {

    public CreditCustomerCommitmentDTO toDTO(
            CreditCustomerCommitmentEntity entity,
            String customerName) {

        if (entity == null) {
            return null;
        }

        CreditCustomerCommitmentDTO dto =
                new CreditCustomerCommitmentDTO();

        dto.setId(entity.getId());

        dto.setTenantId(
                entity.getTenantId()
        );

        dto.setBranchId(
                entity.getBranchId()
        );

        dto.setCustomerId(
                entity.getCustomerId()
        );

        dto.setCustomerName(
                customerName
        );

        dto.setCommitmentDate(
                entity.getCommitmentDate()
        );

        dto.setDueDate(
                entity.getDueDate()
        );

        dto.setAmount(
                entity.getAmount()
        );

        dto.setPaidAmount(
                entity.getPaidAmount()
        );

        dto.setRemainingAmount(
                entity.getRemainingAmount()
        );

        dto.setStatus(
                entity.getStatus()
        );

        dto.setReferenceNo(
                entity.getReferenceNo()
        );

        dto.setRemarks(
                entity.getRemarks()
        );

        dto.setCreatedAt(
                entity.getCreatedAt()
        );

        dto.setUpdatedAt(
                entity.getUpdatedAt()
        );

        return dto;
    }

    public void updateEntity(
            CreditCustomerCommitmentEntity entity,
            CreditCustomerCommitmentDTO dto) {

        entity.setCommitmentDate(
                dto.getCommitmentDate()
        );

        entity.setDueDate(
                dto.getDueDate()
        );

        entity.setAmount(
                dto.getAmount()
        );

        entity.setReferenceNo(
                dto.getReferenceNo()
        );

        entity.setRemarks(
                dto.getRemarks()
        );
    }
}