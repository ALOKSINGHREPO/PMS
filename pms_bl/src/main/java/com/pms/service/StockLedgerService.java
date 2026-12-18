package com.pms.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import com.pms.dto.StockLedgerDTO;

public interface StockLedgerService {

    List<StockLedgerDTO> getAll();

    List<StockLedgerDTO> getByTenantId(Long tenantId);

    Optional<StockLedgerDTO> getById(Long id);

    StockLedgerDTO createStock(StockLedgerDTO ledger);

    StockLedgerDTO updateStock(Long ledgerId, StockLedgerDTO ledger);

    void delete(Long ledgerId);

    Double getCurrentStock(Long productId);

    List<StockLedgerDTO> getStockSummary(Long tenantId, Long branchId);

    List<StockLedgerDTO> findByProductId(Long productId);

    List<StockLedgerDTO> getStockByTenantAndBranch(Long tenantId, Long branchId);

    StockLedgerDTO getStockByProduct(
            Long productId,
            Long tenantId,
            Long branchId);

    void reduceStock(
            Long productId,
            BigDecimal quantity,
            Long tenantId,
            Long branchId);
}