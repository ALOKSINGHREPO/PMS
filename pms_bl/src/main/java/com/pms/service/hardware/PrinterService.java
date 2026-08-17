package com.pms.service.hardware;

import com.pms.dto.ReceiptDTO;
import com.pms.entity.FuelSaleEntity;
import com.pms.entity.ProductSaleEntity;
import com.pms.utility.MapUtil;
import com.pms.entity.ProductMasterEntity;
import com.pms.repository.ProductMasterRepository;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.client.RestTemplate;

import java.text.SimpleDateFormat;
import java.util.*;

@Service
public class PrinterService {

    @Value("${printer.api.url:http://localhost:8082}")
    private String printerApiUrl;

    @Value("${printer.api.key}")
    private String printerApiKey;

    @Autowired
    private ProductMasterRepository productRepository;

    private final RestTemplate restTemplate;
    private final SimpleDateFormat dateFormat = new SimpleDateFormat("dd-MM-yyyy HH:mm:ss");

    public PrinterService() {
        this.restTemplate = new RestTemplate();
    }

    /**
     * Print fuel sale receipt
     */
    public boolean printFuelSaleReceipt(FuelSaleEntity sale, String tenantName) {
        ReceiptDTO receipt = createFuelSaleReceipt(sale, tenantName);
        return printReceipt(receipt);
    }

    /**
     * Print product sale receipt
     */
    public boolean printProductSaleReceipt(ProductSaleEntity sale, String tenantName) {
        ReceiptDTO receipt = createProductSaleReceipt(sale, tenantName);
        return printReceipt(receipt);
    }

    /**
     * Print cash register report
     */
    public boolean printCashRegisterReport(Map<String, Object> reportData, String tenantName) {
        ReceiptDTO receipt = createCashRegisterReport(reportData, tenantName);
        return printReceipt(receipt);
    }

    /**
     * Print custom receipt
     */
    public boolean printCustomReceipt(String content) {
        try {
            Map<String, Object> request = new HashMap<>();
            request.put("type", "CUSTOM");
            request.put("content", content);
            request.put("timestamp", new Date());

            return sendPrintRequest(request);

        } catch (Exception e) {
            System.err.println("Error printing custom receipt: " + e.getMessage());
            return false;
        }
    }

    /**
     * Check printer status
     */
    public Map<String, Object> checkPrinterStatus() {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("X-API-Key", printerApiKey);

            HttpEntity<String> entity = new HttpEntity<>(headers);

            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                printerApiUrl + "/api/printer/status",
                HttpMethod.GET,
                entity,
                new org.springframework.core.ParameterizedTypeReference<Map<String, Object>>() {}
            );

            return response.getBody() != null ? response.getBody() : MapUtil.mapOf("status", "unknown");

        } catch (Exception e) {
            return MapUtil.mapOf("status", "error", "message", e.getMessage());
        }
    }

    /**
     * Get printer paper status
     */
    public boolean checkPaperStatus() {
        try {
            Map<String, Object> status = checkPrinterStatus();
            return "online".equals(status.get("status")) && 
                   Boolean.TRUE.equals(status.get("paperAvailable"));
        } catch (Exception e) {
            return false;
        }
    }

    private boolean printReceipt(ReceiptDTO receipt) {
        try {
            Map<String, Object> request = new HashMap<>();
            request.put("type", receipt.getType());
            request.put("header", receipt.getHeader());
            request.put("content", receipt.getContent());
            request.put("footer", receipt.getFooter());
            request.put("timestamp", new Date());

            return sendPrintRequest(request);

        } catch (Exception e) {
            System.err.println("Error printing receipt: " + e.getMessage());
            return false;
        }
    }

    private boolean sendPrintRequest(Map<String, Object> request) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("X-API-Key", printerApiKey);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);

            ResponseEntity<String> response = restTemplate.exchange(
                printerApiUrl + "/api/printer/print",
                HttpMethod.POST,
                entity,
                String.class
            );

            return response.getStatusCode() == HttpStatus.OK;

        } catch (Exception e) {
            System.err.println("Printer communication error: " + e.getMessage());
            return false;
        }
    }

    private ReceiptDTO createFuelSaleReceipt(FuelSaleEntity sale, String tenantName) {
        ReceiptDTO receipt = new ReceiptDTO();
        receipt.setType("FUEL_SALE");
        
        // Header
        List<String> header = Arrays.asList(
            "================================",
            tenantName,
            "FUEL SALE RECEIPT",
            "================================"
        );
        receipt.setHeader(header);

        // Content
        List<String> content = new ArrayList<>();
        content.add("Receipt No: " + sale.getId());
        content.add("Date: " + dateFormat.format(sale.getSaleDate()));
        content.add("--------------------------------");
        content.add("Dispenser: " + sale.getDispenser().getName());
        content.add("Fuel Type: " + sale.getFuelType().getName());
        content.add("Quantity: " + String.format("%.2f", sale.getQuantity()) + " L");
        content.add("Price/L: " + String.format("%.2f", sale.getPricePerLiter()));
        content.add("Total Amount: " + String.format("%.2f", sale.getTotalAmount()));
        content.add("Payment: " + sale.getPaymentMethod());
        content.add("Staff: " + sale.getStaff().getName());
        receipt.setContent(content);

        // Footer
        List<String> footer = Arrays.asList(
            "--------------------------------",
            "Thank you for visiting!",
            "Please visit again",
            "================================"
        );
        receipt.setFooter(footer);

        return receipt;
    }

    private ReceiptDTO createProductSaleReceipt(ProductSaleEntity sale, String tenantName) {
        ReceiptDTO receipt = new ReceiptDTO();
        receipt.setType("PRODUCT_SALE");
        
        List<String> header = Arrays.asList(
            "================================",
            tenantName,
            "PRODUCT SALE RECEIPT",
            "================================"
        );
        receipt.setHeader(header);

        List<String> content = new ArrayList<>();
        content.add("Receipt No: " + sale.getId());
        content.add("Date: " + dateFormat.format(sale.getSaleDate()));
        content.add("--------------------------------");
        String productName = productRepository.findById(sale.getProductId())
            .map(ProductMasterEntity::getProductName)
            .orElse("Unknown");
        content.add("Product: " + productName);
        content.add("Quantity: " + sale.getQuantity());
        content.add("Unit Price: " + String.format("%.2f", sale.getUnitPrice()));
        content.add("Total Amount: " + String.format("%.2f", sale.getTotalAmount()));
        content.add("Payment: " + sale.getPaymentMethod());
        receipt.setContent(content);

        List<String> footer = Arrays.asList(
            "--------------------------------",
            "Thank you for shopping!",
            "================================"
        );
        receipt.setFooter(footer);

        return receipt;
    }

    private ReceiptDTO createCashRegisterReport(Map<String, Object> reportData, String tenantName) {
        ReceiptDTO receipt = new ReceiptDTO();
        receipt.setType("CASH_REGISTER_REPORT");
        
        List<String> header = Arrays.asList(
            "================================",
            tenantName,
            "CASH REGISTER REPORT",
            "================================"
        );
        receipt.setHeader(header);

        List<String> content = new ArrayList<>();
        content.add("Date: " + dateFormat.format(new Date()));
        content.add("--------------------------------");
        content.add("Opening Balance: " + String.format("%.2f", reportData.get("openingBalance")));
        content.add("Total Sales: " + String.format("%.2f", reportData.get("totalSales")));
        content.add("Cash Sales: " + String.format("%.2f", reportData.get("cashSales")));
        content.add("Card Sales: " + String.format("%.2f", reportData.get("cardSales")));
        content.add("Credit Sales: " + String.format("%.2f", reportData.get("creditSales")));
        content.add("Expenses: " + String.format("%.2f", reportData.get("expenses")));
        content.add("Closing Balance: " + String.format("%.2f", reportData.get("closingBalance")));
        receipt.setContent(content);

        List<String> footer = Arrays.asList(
            "--------------------------------",
            "Report Generated",
            "================================"
        );
        receipt.setFooter(footer);

        return receipt;
    }
}
