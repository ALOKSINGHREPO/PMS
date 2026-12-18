package com.pms.service;

import com.pms.dto.CreditCustomerStatementDTO;

import java.time.LocalDate;

public interface CreditCustomerStatementService {

    CreditCustomerStatementDTO getStatement(
            Long customerId,
            Long tenantId,
            Long branchId,
            LocalDate fromDate,
            LocalDate toDate
    );
}