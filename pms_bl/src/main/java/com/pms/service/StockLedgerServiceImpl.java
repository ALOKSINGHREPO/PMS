package com.pms.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pms.MapStructMapper.StockLedgerMapper;
import com.pms.dto.StockLedgerDTO;
import com.pms.entity.StockLedgerEntity;
import com.pms.repository.StockRepository;

import java.math.BigDecimal;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@Transactional
public class StockLedgerServiceImpl implements StockLedgerService {

	private final static Logger LOGGER = LoggerFactory.getLogger(StockLedgerServiceImpl.class);

	@Autowired
	private StockRepository stockRepository;

	@Autowired
	private StockLedgerMapper stockMapper;

	public StockLedgerDTO addOrUpdateStock(StockLedgerDTO stock) {
		StockLedgerEntity existing = stockRepository.findByProductIdAndTenantIdAndBranchId(stock.getProductId(),
				stock.getTenantId(), stock.getBranchId());

		if (existing != null) {
			existing.setBalance(existing.getBalance().add(stock.getBalance()));
			existing.setTransactionTime(java.time.LocalDateTime.now());
			return stockMapper.toDto(stockRepository.save(existing));
		} else {
			return stockMapper.toDto(stockRepository.save(stockMapper.toEntity(stock)));
		}
	}

	public List<StockLedgerDTO> getStockByTenantAndBranch(Long tenantId, Long branchId) {
		return stockMapper.toDtoList(stockRepository.findByTenantIdAndBranchId(tenantId, branchId));
	}

	public StockLedgerDTO getStockByProduct(Long productId, Long tenantId, Long branchId) {
		return stockMapper.toDto(stockRepository.findByProductIdAndTenantIdAndBranchId(productId, tenantId, branchId));
	}

	public void reduceStock(Long productId, BigDecimal quantity, Long tenantId, Long branchId) {
		StockLedgerEntity stock = stockRepository.findByProductIdAndTenantIdAndBranchId(productId, tenantId, branchId);
		if (stock == null || stock.getBalance().compareTo(quantity) < 0) {
			throw new RuntimeException("Insufficient stock for product: " + productId);
		}
		stock.setBalance(stock.getBalance().subtract(quantity));
		stock.setTransactionTime(java.time.LocalDateTime.now());
		stockRepository.save(stock);
	}

	// ==================================================

	public List<StockLedgerDTO> getAll() {
		return stockMapper.toDtoList(stockRepository.findAll());
	}

	@Override
	public List<StockLedgerDTO> getByTenantId(Long tenantId) {
		return stockMapper.toDtoList(stockRepository.findByTenantId(tenantId));
	}

	public java.util.Optional<StockLedgerDTO> getById(Long id) {

		return stockRepository.findById(id)
	                .map(stockMapper::toDto);
		
	}

	public StockLedgerDTO save(StockLedgerDTO ledger) {
		return  stockMapper.toDto(stockRepository.save(stockMapper.toEntity(ledger)));
	}

	public StockLedgerDTO update(Long id, StockLedgerDTO ledger) {
		ledger.setLedgerId(id);
		return  stockMapper.toDto(stockRepository.save(stockMapper.toEntity(ledger)));
	}

	public void delete(Long id) {
		stockRepository.deleteById(id);
	}

	public Double getCurrentStock(Long productId) {
		return stockRepository.findAll().stream().filter(l -> l.getProductId().equals(productId)).mapToDouble(l -> {
			double inQty = l.getIn_quantity() != null ? l.getIn_quantity().doubleValue() : 0;
			double outQty = l.getOut_quantity() != null ? l.getOut_quantity().doubleValue() : 0;
			return inQty - outQty;
		}).sum();
	}

	public List<StockLedgerDTO> findByProductId(Long productId) {
		return stockMapper.toDtoList(stockRepository.findAll().stream()
				.filter(l -> l.getProductId().equals(productId))
				.collect(java.util.stream.Collectors.toList()));
	}

}
