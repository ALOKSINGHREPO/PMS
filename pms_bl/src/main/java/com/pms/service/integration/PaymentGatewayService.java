package com.pms.service.integration;

import com.pms.dto.PaymentRequestDTO;
import com.pms.dto.PaymentResponseDTO;
import com.pms.utility.MapUtil;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class PaymentGatewayService {

    @Value("${payment.gateway.url:https://api.paymentgateway.com}")
    private String gatewayUrl;

    @Value("${payment.gateway.merchant.id}")
    private String merchantId;

    @Value("${payment.gateway.secret.key}")
    private String secretKey;

    @Value("${payment.gateway.enabled:false}")
    private boolean paymentEnabled;

    private final RestTemplate restTemplate;

    public PaymentGatewayService() {
        this.restTemplate = new RestTemplate();
    }

    /**
     * Process payment through payment gateway
     */
    public PaymentResponseDTO processPayment(PaymentRequestDTO request) {
        if (!paymentEnabled) {
            return createMockResponse(request);
        }

        try {
            // Prepare payment gateway request
            Map<String, Object> paymentRequest = new HashMap<>();
            paymentRequest.put("merchantId", merchantId);
            paymentRequest.put("orderId", request.getTransactionId());
            paymentRequest.put("amount", request.getAmount());
            paymentRequest.put("currency", request.getCurrency());
            paymentRequest.put("paymentMethod", mapPaymentMethod(request.getPaymentType()));
            paymentRequest.put("customerEmail", request.getCustomerEmail());
            paymentRequest.put("customerPhone", request.getCustomerPhone());
            paymentRequest.put("description", "PMS Fuel Sale");
            paymentRequest.put("returnUrl", generateReturnUrl(request.getTransactionId()));
            paymentRequest.put("notifyUrl", generateNotifyUrl(request.getTransactionId()));

            // Add signature for security
            String signature = generateSignature(paymentRequest);
            paymentRequest.put("signature", signature);

            // Set headers
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", "Bearer " + secretKey);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(paymentRequest, headers);

            // Call payment gateway
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                gatewayUrl + "/v1/payments",
                HttpMethod.POST,
                entity,
                new org.springframework.core.ParameterizedTypeReference<Map<String, Object>>() {}
            );

            if (response.getStatusCode() == HttpStatus.OK) {
                Map<String, Object> gatewayResponse = response.getBody();
                return convertGatewayResponse(gatewayResponse);
            } else {
                return createErrorResponse("Payment gateway error");
            }

        } catch (Exception e) {
            return createErrorResponse("Payment processing error: " + e.getMessage());
        }
    }

    /**
     * Verify payment status
     */
    public PaymentResponseDTO verifyPayment(String transactionId) {
        if (!paymentEnabled) {
            return createMockVerificationResponse(transactionId);
        }

        try {
            HttpHeaders headers = new HttpHeaders();
            headers.set("Authorization", "Bearer " + secretKey);

            HttpEntity<String> entity = new HttpEntity<>(headers);

            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                gatewayUrl + "/v1/payments/" + transactionId,
                HttpMethod.GET,
                entity,
                new org.springframework.core.ParameterizedTypeReference<Map<String, Object>>() {}
            );

            if (response.getStatusCode() == HttpStatus.OK) {
                Map<String, Object> paymentData = response.getBody();
                return convertVerificationResponse(paymentData);
            } else {
                return createErrorResponse("Payment verification failed");
            }

        } catch (Exception e) {
            return createErrorResponse("Verification error: " + e.getMessage());
        }
    }

    /**
     * Refund payment
     */
    public boolean refundPayment(String transactionId, Double amount) {
        if (!paymentEnabled) {
            return true; // Mock refund
        }

        try {
            Map<String, Object> refundRequest = new HashMap<>();
            refundRequest.put("paymentId", transactionId);
            refundRequest.put("amount", amount);
            refundRequest.put("reason", "Customer refund");

            String signature = generateSignature(refundRequest);
            refundRequest.put("signature", signature);

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", "Bearer " + secretKey);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(refundRequest, headers);

            ResponseEntity<String> response = restTemplate.exchange(
                gatewayUrl + "/v1/refunds",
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
     * Get payment methods
     */
    public Map<String, Object> getSupportedPaymentMethods() {
        Map<String, Object> methods = new HashMap<>();
        
        methods.put("credit_card", MapUtil.mapOf(
            "enabled", true,
            "name", "Credit/Debit Card",
            "fees", 2.5
        ));
        
        methods.put("upi", MapUtil.mapOf(
            "enabled", true,
            "name", "UPI",
            "fees", 0.0
        ));
        
        methods.put("netbanking", MapUtil.mapOf(
            "enabled", true,
            "name", "Net Banking",
            "fees", 1.5
        ));
        
        methods.put("wallet", MapUtil.mapOf(
            "enabled", true,
            "name", "Mobile Wallet",
            "fees", 2.0
        ));

        return methods;
    }

    // Helper methods
    private String mapPaymentMethod(String paymentType) {
        switch (paymentType.toUpperCase()) {
            case "CARD":
                return "credit_card";
            case "UPI":
                return "upi";
            case "NETBANKING":
                return "netbanking";
            case "WALLET":
                return "wallet";
            default:
                return "cash";
        }
    }

    private String generateSignature(Map<String, Object> data) {
        // Generate HMAC signature for security
        // In real implementation, use proper HMAC-SHA256
        return UUID.randomUUID().toString().replace("-", "");
    }

    private String generateReturnUrl(String transactionId) {
        return "https://your-pms-app.com/payment/return/" + transactionId;
    }

    private String generateNotifyUrl(String transactionId) {
        return "https://your-pms-app.com/api/payment/notify/" + transactionId;
    }

    private PaymentResponseDTO convertGatewayResponse(Map<String, Object> gatewayResponse) {
        PaymentResponseDTO response = new PaymentResponseDTO();
        response.setSuccess("success".equals(gatewayResponse.get("status")));
        response.setTransactionId((String) gatewayResponse.get("orderId"));
        response.setAmount((Double) gatewayResponse.get("amount"));
        response.setPaymentMethod((String) gatewayResponse.get("paymentMethod"));
        response.setGatewayTransactionId((String) gatewayResponse.get("gatewayTransactionId"));
        response.setPaymentUrl((String) gatewayResponse.get("paymentUrl"));
        response.setMessage((String) gatewayResponse.get("message"));
        response.setTimestamp((String) gatewayResponse.get("timestamp"));
        return response;
    }

    private PaymentResponseDTO convertVerificationResponse(Map<String, Object> paymentData) {
        PaymentResponseDTO response = new PaymentResponseDTO();
        response.setSuccess("completed".equals(paymentData.get("status")));
        response.setTransactionId((String) paymentData.get("orderId"));
        response.setAmount((Double) paymentData.get("amount"));
        response.setPaymentMethod((String) paymentData.get("paymentMethod"));
        response.setMessage((String) paymentData.get("status"));
        response.setTimestamp((String) paymentData.get("updatedAt"));
        return response;
    }

    private PaymentResponseDTO createMockResponse(PaymentRequestDTO request) {
        PaymentResponseDTO response = new PaymentResponseDTO();
        response.setSuccess(true);
        response.setTransactionId(request.getTransactionId());
        response.setAmount(request.getAmount());
        response.setPaymentMethod(request.getPaymentType());
        response.setMessage("Mock payment processed successfully");
        response.setTimestamp(java.time.LocalDateTime.now().toString());
        return response;
    }

    private PaymentResponseDTO createMockVerificationResponse(String transactionId) {
        PaymentResponseDTO response = new PaymentResponseDTO();
        response.setSuccess(true);
        response.setTransactionId(transactionId);
        response.setMessage("Payment verified successfully");
        response.setTimestamp(java.time.LocalDateTime.now().toString());
        return response;
    }

    private PaymentResponseDTO createErrorResponse(String message) {
        PaymentResponseDTO response = new PaymentResponseDTO();
        response.setSuccess(false);
        response.setMessage(message);
        return response;
    }
}
