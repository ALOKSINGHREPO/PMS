package com.pms.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pms.dto.FuelSaleDTO;
import com.pms.entity.FuelSaleEntity;
import com.pms.service.FuelSaleService;
import com.pms.service.AuthService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import java.time.LocalDateTime;
import java.util.List;
import javax.servlet.http.HttpServletRequest;

@RestController
@Tag(name = "Fuel Sale", description = "To Handle the fuel sale related operation")
@RequestMapping("/api/fuel-sales")
public class FuelSaleController {

	@Autowired
	private FuelSaleService fuelSaleService;

	@Autowired
	private AuthService authService;

	// -------------------- Record a fuel sale --------------------
	@Operation(summary = "Record New Sale")
	@PostMapping
	public FuelSaleDTO recordSale(@RequestBody FuelSaleDTO saleDTO) {
		return fuelSaleService.recordSale(saleDTO);
	}

	// -------------------- Get sales by branch (filtered by tenant for non-admin) --------------------
	@Operation(summary = "Get sales by Branch")
	@GetMapping("/branch/{branchId}")
	public List<FuelSaleDTO> getSalesByBranch(@PathVariable Long branchId, HttpServletRequest request) {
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
						return fuelSaleService.getSalesByTenant(tenantId);
					}
				}
			}
			return fuelSaleService.getSalesByBranch(branchId);
		} catch (Exception e) {
			return fuelSaleService.getSalesByBranch(branchId);
		}
	}

	// -------------------- Get sales by staff --------------------
	@Operation(summary = "Get sales by staff")
	@GetMapping("/staff/{staffId}")
	public List<FuelSaleDTO> getSalesByStaff(@PathVariable Long staffId) {
		return fuelSaleService.getSalesByStaff(staffId);
	}

	// -------------------- Get sales by dispenser --------------------
	@Operation(summary = "Get sales by dispenser")
	@GetMapping("/dispenser/{dispenserId}")
	public List<FuelSaleDTO> getSalesByDispenser(@PathVariable Long dispenserId) {
		return fuelSaleService.getSalesByDispenser(dispenserId);
	}

	// -------------------- Get sales by branch within a date range
	@Operation(summary = "Get sales by branch within a date range")
	@GetMapping("/branch/{branchId}/range")
	public List<FuelSaleDTO> getSalesByDateRange(@PathVariable Long branchId,
			@RequestParam("from") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime fromDate,
			@RequestParam("to") @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime toDate) {

		return fuelSaleService.getSalesByDateRange(branchId, fromDate, toDate);
	}

	// -------------------- Get sales by tenant --------------------
	@Operation(summary = "Get sales by tenant")
	@GetMapping("/tenant/{tenantId}")
	public List<FuelSaleDTO> getSalesByTenant(@PathVariable Long tenantId) {
		return fuelSaleService.getSalesByTenant(tenantId);
	}
}
