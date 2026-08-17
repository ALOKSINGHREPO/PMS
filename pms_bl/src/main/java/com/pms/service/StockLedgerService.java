package com.pms.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.pms.dto.StockLedgerDTO;


public interface StockLedgerService {

    List<StockLedgerDTO> getAll();

    List<StockLedgerDTO> getByTenantId(Long tenantId);

    java.util.Optional<StockLedgerDTO> getById(Long id);

    StockLedgerDTO save(StockLedgerDTO ledger);

    StockLedgerDTO update(Long id, StockLedgerDTO ledger);

    void delete(Long id);

    // Extra: Get current stock balance for a product
    Double getCurrentStock(Long productId);
    
    List<StockLedgerDTO> findByProductId(Long productId);
}