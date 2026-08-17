package com.pms.controller;

import java.io.IOException;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import com.pms.dto.ProductSaleDTO;
import com.pms.service.ProductSaleService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@Tag(name = "Product Sale", description = "To Manage the product sale")
@RequestMapping("/api/product-sales")
public class ProductSaleController {

	@Autowired
	private  ProductSaleService saleService;

	// -------------------- Record a new sale --------------------
	@Operation(summary = "Record new sale", tags = "Product Sale")
	@PostMapping
	public ProductSaleDTO recordSale(@RequestBody ProductSaleDTO sale) {
		return saleService.recordSale(sale);
		
	}

	// -------------------- Get sales by branch --------------------
	@Operation(summary = "Get sales by branch", tags = "Product Sale")
	@GetMapping("/{tenantId}/{branchId}")
	public List<ProductSaleDTO> getSalesByBranch(@PathVariable Long tenantId, @PathVariable Long branchId) {
		return saleService.getSalesByBranch(tenantId, branchId);
	}

	// -------------------- Sales report (between dates) --------------------
	@Operation(summary = "Sales report (between dates)", tags = "Product Sale")
	@GetMapping("/{tenantId}/{branchId}/report")
	public List<ProductSaleDTO> getSalesReport(@PathVariable Long tenantId, @PathVariable Long branchId,
			@RequestParam String startDate, @RequestParam String endDate) {
		return saleService.getSalesReport(tenantId, branchId, java.time.LocalDateTime.parse(startDate),
				java.time.LocalDateTime.parse(endDate));
	}
	
	

    // 👉 API to download receipt
	/*
	 * @GetMapping("/{id}/receipt") public ResponseEntity<Resource>
	 * getReceipt(@PathVariable Long id) throws IOException { ProductSaleDTO sale =
	 * saleService.findSaleById(id); Path path = Paths.get(sale.getReceiptPath());
	 * Resource resource = new FileSystemResource(path);
	 * 
	 * return ResponseEntity.ok() .contentType(MediaType.APPLICATION_PDF)
	 * .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=" +
	 * path.getFileName()) .body(resource); }
	 */
    
    
    @GetMapping("/{id}/receipt")
    public ResponseEntity<byte[]> downloadReceipt(@PathVariable Long id) {
        byte[] pdf = saleService.getReceipt(id);

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=receipt_" + id + ".pdf")
                .contentType(MediaType.APPLICATION_PDF)
                .body(pdf);
    }
    
    
}
