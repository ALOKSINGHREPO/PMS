package com.pms.service;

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
import com.pms.entity.ProductSaleEntity;
import com.pms.repository.ProductSaleRepository;


@Service
@Transactional
public class ProductSaleServiceImpl implements ProductSaleService {

	@Autowired
    private  ProductSaleRepository saleRepository;

	@Autowired
	private StockLedgerServiceImpl stockService;
	
	@Autowired
	private ProductSaleMapper productSaleMapper;
	
	 private static final String RECEIPT_DIR = "receipts/";
	 

    public ProductSaleDTO recordSale(ProductSaleDTO sale) {
       
    	ProductSaleDTO  saleDTO = new ProductSaleDTO();
        try {
        	
        	 // Step 1: Reduce stock
            stockService.reduceStock(
                    sale.getProductId(),
                    sale.getQuantity(),
                    sale.getTenantId(),
                    sale.getBranchId()
            );

            // Step 2: Calculate total amount
            sale.setTotalAmount(sale.getQuantity().multiply(sale.getUnitPrice()));

            // Generate receipt PDF
            // String receiptPath = generateReceipt(sale);
            
            
            // Generate PDF receipt
            byte[] pdf = generatePdf(sale);
            sale.setReceiptPdf(pdf);
            
            // Update sale with receipt path
            //sale.setReceiptPath(receiptPath);
            
            // Step 3: Save the sale record
            return  saleDTO = productSaleMapper.toDto(saleRepository.save(productSaleMapper.toEntity(sale)));

        } catch (Exception e) {
            return saleDTO;
        }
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
