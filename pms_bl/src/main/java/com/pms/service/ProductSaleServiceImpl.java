package com.pms.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.itextpdf.io.source.ByteArrayOutputStream;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Paragraph;
import com.pms.MapStructMapper.ProductSaleMapper;
import com.pms.dto.ProductSaleDTO;
import com.pms.entity.ProductMasterEntity;
import com.pms.entity.ProductSaleEntity;
import com.pms.repository.ProductMasterRepository;
import com.pms.repository.ProductSaleRepository;
import com.pms.utility.ProductStatus;


@Service
public class ProductSaleServiceImpl implements ProductSaleService {

	@Autowired
    private  ProductSaleRepository saleRepository;

    @Autowired
    private ProductMasterRepository productRepository;

	@Autowired
	private StockLedgerServiceImpl stockService;
	
	@Autowired
	private ProductSaleMapper productSaleMapper;

    private static final String RECEIPT_DIR = "receipts/";
	 

   @Transactional
    public ProductSaleDTO recordSale(ProductSaleDTO sale) {

        // =========================================================
        // 1. Validate required fields
        // =========================================================

        if (sale == null) {
            throw new IllegalArgumentException("Sale data is required");
        }

        if (sale.getTenantId() == null) {
            throw new IllegalArgumentException("Tenant ID is required");
        }

        if (sale.getBranchId() == null) {
            throw new IllegalArgumentException("Branch ID is required");
        }

        if (sale.getProductId() == null) {
            throw new IllegalArgumentException("Product ID is required");
        }

        if (sale.getQuantity() == null
                || sale.getQuantity().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Quantity must be greater than zero"
            );
        }

        // =========================================================
        // 2. Find product
        // =========================================================

        ProductMasterEntity product = productRepository.findByTenantIdAndBranchIdAndProductId(sale.getTenantId(),sale.getBranchId(),sale.getProductId());

        if (product == null) {
            throw new IllegalArgumentException("Product not found");
        }

        // =========================================================
        // 3. Validate product status
        // =========================================================

        if (product.getStatus() == null
                || product.getStatus() != ProductStatus.ACTIVE) {

            throw new IllegalArgumentException(
                    "Product is not active"
            );
        }

        // =========================================================
        // 4. Validate current stock
        // =========================================================

        BigDecimal currentStock = product.getCurrentStock();

        if (currentStock == null) {
            currentStock = BigDecimal.ZERO;
        }

        if (currentStock.compareTo(sale.getQuantity()) < 0) {

            throw new IllegalArgumentException(
                    "Insufficient stock for product: "
                            + product.getProductId()
            );
        }

        // =========================================================
        // 5. Get price and tax from Product Master
        //    Do NOT trust price/tax coming from frontend
        // =========================================================

        BigDecimal unitPrice = product.getUnitPrice();

        if (unitPrice == null) {
            throw new IllegalArgumentException(
                    "Unit price is not configured for product: "
                            + product.getProductName()
            );
        }

        BigDecimal taxRate = product.getTaxRate();

        if (taxRate == null) {
            taxRate = BigDecimal.ZERO;
        }

        // =========================================================
        // 6. Discount
        // =========================================================

        BigDecimal discount = sale.getDiscount();

        if (discount == null) {
            discount = BigDecimal.ZERO;
        }

        if (discount.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException(
                    "Discount cannot be negative"
            );
        }

        // =========================================================
        // 7. Calculate subtotal
        // =========================================================

        BigDecimal subtotal =
                sale.getQuantity().multiply(unitPrice);

        // =========================================================
        // 8. Validate discount
        // =========================================================

        if (discount.compareTo(subtotal) > 0) {
            throw new IllegalArgumentException(
                    "Discount cannot be greater than subtotal"
            );
        }

        // =========================================================
        // 9. Calculate taxable amount
        // =========================================================

        BigDecimal taxableAmount =
                subtotal.subtract(discount);

        // =========================================================
        // 10. Calculate tax
        // =========================================================

        BigDecimal taxAmount =
                taxableAmount
                        .multiply(taxRate)
                        .divide(
                                new BigDecimal("100"),
                                2,
                                RoundingMode.HALF_UP
                        );

        // =========================================================
        // 11. Calculate final total
        // =========================================================

        BigDecimal totalAmount =
                taxableAmount.add(taxAmount);

        // =========================================================
        // 12. Set server-controlled values
        // =========================================================

        sale.setUnitPrice(unitPrice);
        sale.setTaxRate(taxRate);
        sale.setDiscount(discount);
        sale.setSubTotal(subtotal);
        sale.setTaxAmount(taxAmount);
        sale.setTotalAmount(totalAmount);

        if (sale.getSaleTime() == null) {
            sale.setSaleTime(LocalDateTime.now());
        }

        // Product UOM is normally better to get from ProductMaster
        // if your ProductSaleDTO has unitOfMeasure.
        // sale.setUnitOfMeasure(product.getUnitOfMeasure());

        // =========================================================
        // 13. Save Sale
        // =========================================================

        ProductSaleEntity saleEntity =
                productSaleMapper.toEntity(sale);

        saleEntity = saleRepository.save(saleEntity);

        // =========================================================
        // 14. Reduce Stock
        // =========================================================

        stockService.reduceStock(
                sale.getProductId(),
                sale.getQuantity(),
                sale.getTenantId(),
                sale.getBranchId()
        );

        // =========================================================
        // 15. Generate Receipt
        // =========================================================

        try {

            ProductSaleDTO savedSale =
                    productSaleMapper.toDto(saleEntity);

            byte[] pdf = generatePdf(savedSale);

            saleEntity.setReceiptPdf(pdf);

            saleEntity = saleRepository.save(saleEntity);

        } catch (Exception e) {

            // Receipt failure should not cancel the sale
            System.err.println(
                    "Failed to generate receipt PDF: "
                            + e.getMessage()
            );

            saleEntity.setReceiptPdf(null);
        }

        // =========================================================
        // 16. Return saved sale
        // =========================================================

        return productSaleMapper.toDto(saleEntity);
    }

    public List<ProductSaleDTO> getSalesByBranch(Long tenantId, Long branchId) {
        return productSaleMapper.toDtoList(saleRepository.findByTenantIdAndBranchId(tenantId, branchId));
    }

	@Override
	public List<ProductSaleDTO> getSalesReport(Long tenantId, Long branchId, LocalDateTime start, LocalDateTime end) {
		// TODO Auto-generated method stub
		return null;
	}

//    public List<ProductSaleDTO> getSalesReport(Long tenantId, Long branchId,
//                                     java.time.LocalDateTime start,
//                                     java.time.LocalDateTime end) {
//        return   productSaleMapper.toDtoList(saleRepository.findBySaleDateBetweenAndTenantIdAndBranchId(start, end, tenantId, branchId));
//    }
    
    
    
	
	public String generateReceipt(ProductSaleDTO sale) throws Exception {
        // Ensure folder exists
        Files.createDirectories(Paths.get(RECEIPT_DIR));

        String fileName = RECEIPT_DIR + "receipt_" + sale.getSaleId() + ".pdf";

        PdfWriter writer = new PdfWriter(fileName);
        PdfDocument pdf = new PdfDocument(writer);
        Document document = new Document(pdf);

        // Add Receipt Content
        document.add(new Paragraph("🧾 Product Sale Receipt").setBold().setFontSize(16));
        document.add(new Paragraph("Sale ID: " + sale.getSaleId()));
        document.add(new Paragraph("Date: " + LocalDateTime.now().toString()));
        document.add(new Paragraph("Product ID: " + sale.getProductId()));
        document.add(new Paragraph("Quantity: " + sale.getQuantity()));
        document.add(new Paragraph("Unit Price: ₹" + sale.getUnitPrice()));
        document.add(new Paragraph("Subtotal: ₹" + sale.getSubTotal()));
        document.add(new Paragraph("Tax: ₹" + sale.getTaxAmount()));
        document.add(new Paragraph("Total: ₹" + sale.getTotalAmount()));

        document.close();
        return fileName;
    }
	
	
	public  byte[] generatePdf(ProductSaleDTO sale) throws Exception {
	       
		  	ByteArrayOutputStream baos = new ByteArrayOutputStream();

	        PdfWriter writer = new PdfWriter(baos);
	        PdfDocument pdf = new PdfDocument(writer);
	        Document document = new Document(pdf);

	        document.add(new Paragraph("=== Product Sale Receipt ==="));
	        document.add(new Paragraph("Sale ID: " + (sale.getSaleId() != null ? sale.getSaleId() : "New")));
	        document.add(new Paragraph("Customer: " + sale.getCustomerName()));
	        document.add(new Paragraph("Quantity: " + sale.getQuantity()));
	        document.add(new Paragraph("Unit Price: ₹" + sale.getUnitPrice()));
	        document.add(new Paragraph("Tax: " + sale.getTaxRate() + "%"));
	        document.add(new Paragraph("Total: ₹" + sale.getTotalAmount()));

	        document.close();
	        return baos.toByteArray(); // return PDF as byte[]
	}
	  
	  
	public byte[] getReceipt(Long saleId) {
        return saleRepository.findById(saleId)
                .map(ProductSaleEntity::getReceiptPdf)
                .orElseThrow(() -> new RuntimeException("Receipt not found for sale " + saleId));
    }
	
	

	@Override
	public ProductSaleDTO findSaleById(Long saleId) {
		// TODO Auto-generated method stub
		return   productSaleMapper.toDto(saleRepository.findById(saleId));
	}
}
