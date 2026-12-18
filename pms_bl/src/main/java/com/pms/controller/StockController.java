package com.pms.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pms.dto.StockLedgerDTO;
import com.pms.service.StockLedgerService;
import com.pms.service.AuthService;

import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.List;
import javax.servlet.http.HttpServletRequest;

@RestController
@Tag(name = "Stock Management", description = "To manage the stock related operation")
@RequestMapping("/api/stock-management")
public class StockController {

	@Autowired
	private StockLedgerService stockService;

	@Autowired
	private AuthService authService;

    @GetMapping
    public List<StockLedgerDTO> getAll(HttpServletRequest request) {
        try {
            String authHeader = request.getHeader("Authorization");
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                var currentUser = authService.getUserByToken(token);
                if (currentUser != null && currentUser.getRole() != null && 
                    !currentUser.getRole().equals("ADMIN")) {
                    // Filter by tenant for non-admin users
                    Long tenantId = currentUser.getTenantId();
                    if (tenantId != null) {
                        return stockService.getByTenantId(tenantId);
                    }
                }
            }
            // Admin or no token - return all stock
            return stockService.getAll();
        } catch (Exception e) {
            return stockService.getAll();
        }
    }

    @GetMapping("/summary/{tenantId}/{branchId}")
    public ResponseEntity<List<StockLedgerDTO>> getStockSummary(
            @PathVariable Long tenantId,
            @PathVariable Long branchId) {

        return ResponseEntity.ok(
                stockService.getStockSummary(tenantId, branchId)
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<StockLedgerDTO> getById(@PathVariable Long id) {
        return stockService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/{tenantId}/{branchId}")
    public StockLedgerDTO create(@PathVariable Long tenantId, @PathVariable Long branchId, @RequestBody StockLedgerDTO ledger) {
        ledger.setTenantId(tenantId);
        ledger.setBranchId(branchId);
        return stockService.createStock(ledger);
    }

    @PutMapping("/{tenantId}/{branchId}/{id}")
    public ResponseEntity<StockLedgerDTO> update(@PathVariable Long tenantId, @PathVariable Long branchId, @PathVariable Long id, @RequestBody StockLedgerDTO ledger) {
        if (!stockService.getById(id).isPresent()) {
            return ResponseEntity.notFound().build();
        }
        ledger.setTenantId(tenantId);
        ledger.setBranchId(branchId);
        return ResponseEntity.ok(stockService.updateStock(id, ledger));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!stockService.getById(id).isPresent()) {
            return ResponseEntity.notFound().build();
        }
        stockService.delete(id);
        return ResponseEntity.noContent().build();
    }
    
    
}
