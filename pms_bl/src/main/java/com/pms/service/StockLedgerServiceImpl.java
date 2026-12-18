package com.pms.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pms.MapStructMapper.StockLedgerMapper;
import com.pms.dto.StockLedgerDTO;
import com.pms.entity.ProductMasterEntity;
import com.pms.entity.StockLedgerEntity;
import com.pms.repository.ProductMasterRepository;
import com.pms.repository.StockRepository;
import com.pms.utility.ProductStatus;
import com.pms.utility.StockTransactionType;

@Service
@Transactional
public class StockLedgerServiceImpl implements StockLedgerService {

    @Autowired
    private StockRepository stockRepository;

    @Autowired
    private ProductMasterRepository productMasterRepository;

    @Autowired
    private StockLedgerMapper stockMapper;


    // =========================================================
    // CREATE STOCK
    // =========================================================

    @Override
    @Transactional
    public StockLedgerDTO createStock(StockLedgerDTO dto) {

        // 1. Product validation
        if (dto == null) {
            throw new IllegalArgumentException("Stock data is required");
        }

        if (dto.getProductId() == null) {
            throw new IllegalArgumentException("Product must be selected");
        }

        // 2. Get product
        ProductMasterEntity product =
                productMasterRepository.findById(dto.getProductId())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Product not found: "
                                                + dto.getProductId()));

        // 3. Validate transaction type
        if (dto.getTransactionType() == null) {
            throw new IllegalArgumentException(
                    "Transaction type is required");
        }

        // 4. Get quantities
        BigDecimal inQuantity =
                dto.getInQuantity() != null
                        ? dto.getInQuantity()
                        : BigDecimal.ZERO;

        BigDecimal outQuantity =
                dto.getOutQuantity() != null
                        ? dto.getOutQuantity()
                        : BigDecimal.ZERO;

        // 5. Validate quantities
        validateQuantities(
                dto.getTransactionType(),
                inQuantity,
                outQuantity);

        // 6. Current stock from Product Master
        BigDecimal currentStock =
                product.getCurrentStock() != null
                        ? product.getCurrentStock()
                        : BigDecimal.ZERO;

        // 7. Calculate new balance
        BigDecimal newBalance =
                currentStock
                        .add(inQuantity)
                        .subtract(outQuantity);

        // 8. Prevent negative stock
        if (newBalance.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    "Insufficient stock. Current stock: "
                            + currentStock);
        }

        // =====================================================
        // IMPORTANT
        // We DO NOT modify openingStock here.
        // Opening stock is maintained separately.
        // =====================================================

        // 9. Update Product Master current stock
        product.setCurrentStock(newBalance);

        productMasterRepository.save(product);

        // 10. Create ledger
        StockLedgerEntity ledger = new StockLedgerEntity();

        ledger.setTenantId(product.getTenantId());
        ledger.setBranchId(product.getBranchId());
        ledger.setProductId(product.getProductId());
        ledger.setProductName(product.getProductName());

        ledger.setTransactionType(
                dto.getTransactionType());

        ledger.setInQuantity(inQuantity);
        ledger.setOutQuantity(outQuantity);

        // Balance AFTER transaction
        ledger.setBalance(newBalance);

        ledger.setUnitPrice(
                dto.getUnitPrice() != null
                        ? dto.getUnitPrice()
                        : product.getUnitPrice());

        ledger.setReferenceNo(dto.getReferenceNo());
        ledger.setRemarks(dto.getRemarks());

        ledger.setTransactionTime(
                dto.getTransactionTime() != null
                        ? dto.getTransactionTime()
                        : LocalDateTime.now());

        // 11. Save ledger
        StockLedgerEntity savedLedger =
                stockRepository.save(ledger);

        // 12. Return DTO
        return stockMapper.toDto(savedLedger);
    }


    // =========================================================
    // UPDATE STOCK
    // =========================================================

    @Override
    @Transactional
    public StockLedgerDTO updateStock(
            Long ledgerId,
            StockLedgerDTO dto) {

        if (ledgerId == null) {
            throw new IllegalArgumentException(
                    "Ledger ID is required");
        }

        if (dto == null) {
            throw new IllegalArgumentException(
                    "Stock data is required");
        }

        // 1. Get existing ledger
        StockLedgerEntity existingLedger =
                stockRepository.findById(ledgerId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Stock ledger not found: "
                                                + ledgerId));

        // 2. Product validation
        if (dto.getProductId() == null) {
            throw new IllegalArgumentException(
                    "Product must be selected");
        }

        // For safety, don't allow changing product during edit.
        if (!existingLedger.getProductId()
                .equals(dto.getProductId())) {

            throw new IllegalArgumentException(
                    "Product cannot be changed while editing a stock transaction");
        }

        // 3. Get product
        ProductMasterEntity product =
                productMasterRepository.findById(
                        existingLedger.getProductId())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Product not found: "
                                                + existingLedger.getProductId()));

        // 4. Transaction type
        if (dto.getTransactionType() == null) {
            throw new IllegalArgumentException(
                    "Transaction type is required");
        }

        // 5. Old quantities
        BigDecimal oldIn =
                existingLedger.getInQuantity() != null
                        ? existingLedger.getInQuantity()
                        : BigDecimal.ZERO;

        BigDecimal oldOut =
                existingLedger.getOutQuantity() != null
                        ? existingLedger.getOutQuantity()
                        : BigDecimal.ZERO;

        // 6. New quantities
        BigDecimal newIn =
                dto.getInQuantity() != null
                        ? dto.getInQuantity()
                        : BigDecimal.ZERO;

        BigDecimal newOut =
                dto.getOutQuantity() != null
                        ? dto.getOutQuantity()
                        : BigDecimal.ZERO;

        // 7. Validate new quantities
        validateQuantities(
                dto.getTransactionType(),
                newIn,
                newOut);

        // 8. Current product stock
        BigDecimal currentStock =
                product.getCurrentStock() != null
                        ? product.getCurrentStock()
                        : BigDecimal.ZERO;

        // 9. Reverse old transaction
        BigDecimal stockAfterRemovingOld =
                currentStock
                        .subtract(oldIn)
                        .add(oldOut);

        if (stockAfterRemovingOld.compareTo(
                BigDecimal.ZERO) < 0) {

            throw new IllegalArgumentException(
                    "Invalid stock state while updating ledger");
        }

        // 10. Apply new transaction
        BigDecimal newBalance =
                stockAfterRemovingOld
                        .add(newIn)
                        .subtract(newOut);

        // 11. Prevent negative stock
        if (newBalance.compareTo(BigDecimal.ZERO) < 0) {

            throw new IllegalArgumentException(
                    "Insufficient stock. Available stock: "
                            + stockAfterRemovingOld);
        }

        // 12. Update Product Master
        product.setCurrentStock(newBalance);

        productMasterRepository.save(product);

        // 13. Update ledger
        existingLedger.setTransactionType(
                dto.getTransactionType());

        existingLedger.setInQuantity(newIn);
        existingLedger.setOutQuantity(newOut);

        existingLedger.setBalance(newBalance);

        existingLedger.setUnitPrice(
                dto.getUnitPrice() != null
                        ? dto.getUnitPrice()
                        : product.getUnitPrice());

        existingLedger.setReferenceNo(
                dto.getReferenceNo());

        existingLedger.setRemarks(
                dto.getRemarks());

        if (dto.getTransactionTime() != null) {
            existingLedger.setTransactionTime(
                    dto.getTransactionTime());
        }

        // 14. Save
        StockLedgerEntity updatedLedger =
                stockRepository.save(existingLedger);

        return stockMapper.toDto(updatedLedger);
    }


    // =========================================================
    // DELETE STOCK
    // =========================================================

    @Override
    @Transactional
    public void delete(Long ledgerId) {

        if (ledgerId == null) {
            throw new IllegalArgumentException(
                    "Ledger ID is required");
        }

        // 1. Get ledger
        StockLedgerEntity ledger =
                stockRepository.findById(ledgerId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Stock ledger not found: "
                                                + ledgerId));

        // 2. Get product
        ProductMasterEntity product =
                productMasterRepository.findById(
                        ledger.getProductId())
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Product not found: "
                                                + ledger.getProductId()));

        // 3. Get quantities
        BigDecimal inQuantity =
                ledger.getInQuantity() != null
                        ? ledger.getInQuantity()
                        : BigDecimal.ZERO;

        BigDecimal outQuantity =
                ledger.getOutQuantity() != null
                        ? ledger.getOutQuantity()
                        : BigDecimal.ZERO;

        // 4. Reverse transaction
        BigDecimal newCurrentStock =
                product.getCurrentStock()
                        .subtract(inQuantity)
                        .add(outQuantity);

        // 5. Prevent negative stock
        if (newCurrentStock.compareTo(
                BigDecimal.ZERO) < 0) {

            throw new IllegalArgumentException(
                    "Cannot delete this transaction because it would make stock negative");
        }

        // 6. Update product
        product.setCurrentStock(newCurrentStock);

        productMasterRepository.save(product);

        // 7. Delete ledger
        stockRepository.delete(ledger);
    }


    // =========================================================
    // VALIDATE QUANTITIES
    // =========================================================

    private void validateQuantities(
            StockTransactionType transactionType,
            BigDecimal inQuantity,
            BigDecimal outQuantity) {

        if (inQuantity.compareTo(BigDecimal.ZERO) < 0
                || outQuantity.compareTo(BigDecimal.ZERO) < 0) {

            throw new IllegalArgumentException(
                    "Quantity cannot be negative");
        }

        switch (transactionType) {

            case PURCHASE:

                if (inQuantity.compareTo(BigDecimal.ZERO) <= 0) {
                    throw new IllegalArgumentException(
                            "Purchase must have In Quantity");
                }

                if (outQuantity.compareTo(BigDecimal.ZERO) > 0) {
                    throw new IllegalArgumentException(
                            "Purchase cannot have Out Quantity");
                }

                break;


            case SALE:

                if (outQuantity.compareTo(BigDecimal.ZERO) <= 0) {
                    throw new IllegalArgumentException(
                            "Sale must have Out Quantity");
                }

                if (inQuantity.compareTo(BigDecimal.ZERO) > 0) {
                    throw new IllegalArgumentException(
                            "Sale cannot have In Quantity");
                }

                break;


            case ADJUSTMENT:

                if (inQuantity.compareTo(BigDecimal.ZERO) > 0
                        && outQuantity.compareTo(BigDecimal.ZERO) > 0) {

                    throw new IllegalArgumentException(
                            "Adjustment cannot have both In and Out Quantity");
                }

                if (inQuantity.compareTo(BigDecimal.ZERO) == 0
                        && outQuantity.compareTo(BigDecimal.ZERO) == 0) {

                    throw new IllegalArgumentException(
                            "Adjustment must have In or Out Quantity");
                }

                break;

            default:

                throw new IllegalArgumentException(
                        "Invalid transaction type");
        }
    }


    // =========================================================
    // GET ALL
    // =========================================================

    @Override
    public List<StockLedgerDTO> getAll() {

        return stockMapper.toDtoList(
                stockRepository.findAll());
    }


    // =========================================================
    // GET BY TENANT
    // =========================================================

    @Override
    public List<StockLedgerDTO> getByTenantId(
            Long tenantId) {

        return stockMapper.toDtoList(
                stockRepository.findByTenantId(tenantId));
    }


    // =========================================================
    // GET BY ID
    // =========================================================

    @Override
    public Optional<StockLedgerDTO> getById(Long id) {

        return stockRepository.findById(id)
                .map(stockMapper::toDto);
    }


    // =========================================================
    // GET BY TENANT + BRANCH
    // =========================================================

    @Override
    public List<StockLedgerDTO> getStockByTenantAndBranch(
            Long tenantId,
            Long branchId) {

        return stockMapper.toDtoList(
                stockRepository.findByTenantIdAndBranchId(
                        tenantId,
                        branchId));
    }


    // =========================================================
    // GET BY PRODUCT
    // =========================================================

    @Override
    public StockLedgerDTO getStockByProduct(
            Long productId,
            Long tenantId,
            Long branchId) {

        List<StockLedgerEntity> ledgers =
                stockRepository
                        .findByProductIdAndTenantIdAndBranchIdOrderByTransactionTimeAscLedgerIdAsc(
                                productId,
                                tenantId,
                                branchId);

        if (ledgers.isEmpty()) {
            return null;
        }

        return stockMapper.toDto(
                ledgers.get(ledgers.size() - 1));
    }


    // =========================================================
    // REDUCE STOCK
    // =========================================================

    @Override
    @Transactional
    public void reduceStock(
            Long productId,
            BigDecimal quantity,
            Long tenantId,
            Long branchId) {

        if (quantity == null
                || quantity.compareTo(BigDecimal.ZERO) <= 0) {

            throw new IllegalArgumentException(
                    "Quantity must be greater than zero");
        }

        ProductMasterEntity product =
                productMasterRepository.findById(productId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Product not found: "
                                                + productId));

        BigDecimal currentStock =
                product.getCurrentStock() != null
                        ? product.getCurrentStock()
                        : BigDecimal.ZERO;

        if (currentStock.compareTo(quantity) < 0) {

            throw new RuntimeException(
                    "Insufficient stock for product: "
                            + productId);
        }

        BigDecimal newBalance =
                currentStock.subtract(quantity);

        // Update product master
        product.setCurrentStock(newBalance);

        productMasterRepository.save(product);

        // IMPORTANT:
        // Create a NEW ledger transaction.
        StockLedgerEntity ledger =
                new StockLedgerEntity();

        ledger.setTenantId(tenantId);
        ledger.setBranchId(branchId);
        ledger.setProductId(productId);
        ledger.setProductName(product.getProductName());

        ledger.setTransactionType(
                StockTransactionType.SALE);

        ledger.setInQuantity(BigDecimal.ZERO);
        ledger.setOutQuantity(quantity);

        ledger.setBalance(newBalance);

        ledger.setUnitPrice(
                product.getUnitPrice());

        ledger.setTransactionTime(
                LocalDateTime.now());

        stockRepository.save(ledger);
    }


    // =========================================================
    // CURRENT STOCK
    // =========================================================

    @Override
    public Double getCurrentStock(Long productId) {

        ProductMasterEntity product =
                productMasterRepository.findById(productId)
                        .orElseThrow(() ->
                                new RuntimeException(
                                        "Product not found: "
                                                + productId));

        return product.getCurrentStock() != null
                ? product.getCurrentStock().doubleValue()
                : 0.0;
    }


    // =========================================================
    // FIND BY PRODUCT
    // =========================================================

    @Override
    public List<StockLedgerDTO> findByProductId(
            Long productId) {

        return stockMapper.toDtoList(
                stockRepository
                        .findByProductIdOrderByTransactionTimeAscLedgerIdAsc(
                                productId));
    }

     // =========================================================
    // GET STOCK SUMMARY 
    // =========================================================

    public List<StockLedgerDTO> getStockSummary(  Long tenantId, Long branchId) {

    List<ProductMasterEntity> products = productMasterRepository.findByTenantIdAndBranchIdAndStatus( tenantId, branchId, ProductStatus.ACTIVE );

    return products.stream().map(product -> {

        StockLedgerDTO dto = new StockLedgerDTO();

        dto.setTenantId(tenantId);
        dto.setBranchId(branchId);
        dto.setProductId(product.getProductId());
        dto.setProductName(product.getProductName());
        dto.setBalance( product.getCurrentStock() != null? product.getCurrentStock(): BigDecimal.ZERO);
        dto.setReorderLevel( product.getReorderLevel() != null? product.getReorderLevel() : BigDecimal.ZERO);
        return dto;
    }).collect(Collectors.toList());
}
}