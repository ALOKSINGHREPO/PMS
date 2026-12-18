package com.pms.service;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pms.dto.FuelShiftPaymentSummaryDTO;
import com.pms.entity.FuelShiftPaymentSummaryEntity;
import com.pms.MapStructMapper.FuelShiftPaymentSummaryMapper;
import com.pms.repository.FuelShiftPaymentSummaryRepository;

@Service
public class FuelShiftPaymentSummaryServiceImpl
        implements FuelShiftPaymentSummaryService {

    @Autowired
    private FuelShiftPaymentSummaryRepository paymentSummaryRepository;

    @Autowired
    private FuelShiftPaymentSummaryMapper paymentSummaryMapper;

    @Override
    public Optional<FuelShiftPaymentSummaryDTO> getByShiftId(
            Long tenantId,
            Long branchId,
            Long shiftId) {

        return paymentSummaryRepository
                .findByTenantIdAndBranchIdAndShiftId(
                        tenantId,
                        branchId,
                        shiftId
                )
                .map(paymentSummaryMapper::toDTO);
    }
}