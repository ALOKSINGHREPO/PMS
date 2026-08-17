package com.pms.service.hardware;

import com.pms.dto.PaymentRequestDTO;
import com.pms.dto.PaymentResponseDTO;
import com.pms.utility.MapUtil;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.scheduling.annotation.Async;

import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

@Service
public class POSService {

    @Value("${pos.api.url:http://localhost:8081}")
    private String posApiUrl;

    @Value("${pos.api.key}")
    private String posApiKey;

    private final RestTemplate restTemplate;

    public POSService() {
        this.restTemplate = new RestTemplate();
    }

    /**
     * Process payment through POS terminal
     */
    @Async
    public CompletableFuture<PaymentResponseDTO> processPayment(PaymentRequestDTO request) {
        try {
            // Prepare POS payment request
            Map<String, Object> posRequest = new HashMap<>();
            posRequest.put("amount", request.getAmount());
            posRequest.put("currency", request.getCurrency());
            posRequest.put("paymentType", request.getPaymentType());
            posRequest.put("transactionId", request.getTransactionId());
            posRequest.put("customerId", request.getCustomerId());

            // Set headers
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("X-API-Key", posApiKey);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(posRequest, headers);

            // Call POS API
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                posApiUrl + "/api/payment/process",
                HttpMethod.POST,
                entity,
                new org.springframework.core.ParameterizedTypeReference<Map<String, Object>>() {}
            );

            if (response.getStatusCode() == HttpStatus.OK) {
                Map<String, Object> posResponse = response.getBody();
                return CompletableFuture.completedFuture(convertToPaymentResponse(posResponse));
            } else {
                return CompletableFuture.completedFuture(createErrorResponse("POS payment failed"));
            }

        } catch (Exception e) {
            return CompletableFuture.completedFuture(createErrorResponse("POS communication error: " + e.getMessage()));
        }
    }

    /**
     * Check POS terminal status
     */
    public Map<String, Object> checkTerminalStatus() {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("X-API-Key", posApiKey);

            HttpEntity<String> entity = new HttpEntity<>(headers);

            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                posApiUrl + "/api/terminal/status",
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
     * Void a transaction
     */
    public boolean voidTransaction(String transactionId) {
        try {
            Map<String, Object> request = MapUtil.mapOf("transactionId", transactionId);
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("X-API-Key", posApiKey);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(request, headers);

            ResponseEntity<String> response = restTemplate.exchange(
                posApiUrl + "/api/payment/void",
                HttpMethod.POST,
                entity,
                String.class
            );

            return response.getStatusCode() == HttpStatus.OK;

        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Get transaction receipt
     */
    public String getTransactionReceipt(String transactionId) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("X-API-Key", posApiKey);

            HttpEntity<String> entity = new HttpEntity<>(headers);

            ResponseEntity<String> response = restTemplate.exchange(
                posApiUrl + "/api/payment/receipt/" + transactionId,
                HttpMethod.GET,
                entity,
                String.class
            );

            return response.getBody();

        } catch (Exception e) {
            return null;
        }
    }

    private PaymentResponseDTO convertToPaymentResponse(Map<String, Object> posResponse) {
        PaymentResponseDTO response = new PaymentResponseDTO();
        response.setSuccess((Boolean) posResponse.get("success"));
        response.setTransactionId((String) posResponse.get("transactionId"));
        response.setAmount((Double) posResponse.get("amount"));
        response.setPaymentMethod((String) posResponse.get("paymentMethod"));
        response.setReceiptNumber((String) posResponse.get("receiptNumber"));
        response.setMessage((String) posResponse.get("message"));
        response.setTimestamp((String) posResponse.get("timestamp"));
        return response;
    }

    private PaymentResponseDTO createErrorResponse(String message) {
        PaymentResponseDTO response = new PaymentResponseDTO();
        response.setSuccess(false);
        response.setMessage(message);
        return response;
    }
}
