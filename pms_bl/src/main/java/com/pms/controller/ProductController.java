package com.pms.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.pms.dto.ProductMasterDTO;
import com.pms.service.ProductService;
import com.pms.utility.ProductStatus;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@Tag(name = "Product Management", description = "To Manage the product ( Add / update / delete )  product)")
@RequestMapping("/api/products")
public class ProductController {

	@Autowired
	private  ProductService service;

	// -------------------- Add new Product --------------------
	@Operation(summary = "Add new Product", tags = "Product Management")
	@PostMapping("/{tenantId}/{branchId}")
	public ResponseEntity<ProductMasterDTO> create(@PathVariable Long tenantId, @PathVariable Long branchId, @RequestBody ProductMasterDTO req) {
		req.setTenantId(tenantId);
		req.setBranchId(branchId); 
		return ResponseEntity.ok(service.saveProduct(req));
	}

	// -------------------- Update Existing Product --------------------
	@Operation(summary = "Update Existing Product", tags = "Product Management")
	@PutMapping("/{tenantId}/{branchId}/{productId}")
	public ResponseEntity<ProductMasterDTO> update(@PathVariable Long tenantId, @PathVariable Long branchId,
			@PathVariable Long productId, @RequestBody ProductMasterDTO req) {
		// Optional: validate tenant/branch match by fetching first
		return ResponseEntity.ok(service.updateProduct(productId, req));
	}

	// -------------------- Get all products based on Tenant, Branch, Status  --------------------
	@Operation(summary = "Get all products based on Tenant, Branch, Status", tags = "Product Management")
	@GetMapping
	public ResponseEntity<List<ProductMasterDTO>> list(
			@RequestParam(required = false) Long tenantId,
			@RequestParam(required = false) Long branchId,
			@RequestParam(required = false) ProductStatus status) {
		return ResponseEntity.ok(service.getAllProducts(tenantId, branchId, status));
	}

	// -------------------- Get product by Id --------------------
	@Operation(summary = "Get product by Id", tags = "Product Management")
	@GetMapping("/{productId}")
	public ResponseEntity<ProductMasterDTO> getProductById(@PathVariable Long productId) {
		return ResponseEntity.ok(service.getProductById(productId));
	}
}