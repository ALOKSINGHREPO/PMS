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


	/*
	 * // -------------------- Add or updae the stock --------------------
	 * 
	 * @Operation(summary = "Add or updae the stock", tags = "Stock Management")
	 * 
	 * @PostMapping public StockLedgerDTO addOrUpdateStock(@RequestBody
	 * StockLedgerDTO stock) { return stockService.addOrUpdateStock(stock); }
	 * 
	 * // -------------------- Get stock by tenant & branch --------------------
	 * 
	 * @Operation(summary = "Get stock by tenant & branch", tags =
	 * "Stock Management")
	 * 
	 * @GetMapping("/{tenantId}/{branchId}") public List<StockLedgerDTO>
	 * getStockByTenantAndBranch(@PathVariable Long tenantId, @PathVariable Long
	 * branchId) { return stockService.getStockByTenantAndBranch(tenantId,
	 * branchId); }
	 * 
	 * // -------------------- Get stock by tenant & branch --------------------
	 * 
	 * @Operation(summary = "Get stock by tenant , branch & product", tags =
	 * "Stock Management")
	 * 
	 * @GetMapping("/{tenantId}/{branchId}/{productId}") public StockLedgerDTO
	 * getStockByProduct(@PathVariable Long tenantId, @PathVariable Long branchId,
	 * 
	 * @PathVariable Long productId) { return
	 * stockService.getStockByProduct(productId, tenantId, branchId); }
	 * 
	 * // -------------------- Get stock by tenant , branch , product and quantity
	 * --------------------
	 * 
	 * @Operation(summary = "Reduce the stock by quantity", tags =
	 * "Stock Management")
	 * 
	 * @PostMapping("/reduce") public String reduceStock(@RequestParam Long
	 * productId, @RequestParam BigDecimal quantity,
	 * 
	 * @RequestParam Long tenantId, @RequestParam Long branchId) {
	 * stockService.reduceStock(productId, quantity, tenantId, branchId); return
	 * "Stock reduced successfully!"; }
	 */
	
	
	//=========================
	
	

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

    @GetMapping("/{id}")
    public ResponseEntity<StockLedgerDTO> getById(@PathVariable Long id) {
        return stockService.getById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public StockLedgerDTO create(@RequestBody StockLedgerDTO ledger) {
        return stockService.save(ledger);
    }

    @PutMapping("/{id}")
    public ResponseEntity<StockLedgerDTO> update(@PathVariable Long id, @RequestBody StockLedgerDTO ledger) {
        if (!stockService.getById(id).isPresent()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(stockService.update(id, ledger));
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
