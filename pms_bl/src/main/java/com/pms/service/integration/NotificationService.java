package com.pms.service.integration;

import com.pms.entity.FuelSaleEntity;
import com.pms.entity.CreditCustomerEntity;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.client.RestTemplate;
import org.springframework.scheduling.annotation.Async;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class NotificationService {

    @Value("${sms.api.url:https://api.smsprovider.com}")
    private String smsApiUrl;

    @Value("${sms.api.key}")
    private String smsApiKey;

    @Value("${email.api.url:https://api.emailprovider.com}")
    private String emailApiUrl;

    @Value("${email.api.key}")
    private String emailApiKey;

    @Value("${notification.enabled:true}")
    private boolean notificationsEnabled;

    @Value("${notification.sender.name:PMS}")
    private String senderName;

    @Value("${notification.sender.email:noreply@pms.com}")
    private String senderEmail;

    @Value("${notification.sender.phone:+919876543210}")
    private String senderPhone;

    private final RestTemplate restTemplate;
    private final DateTimeFormatter dateFormatter = DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm:ss");

    public NotificationService() {
        this.restTemplate = new RestTemplate();
    }

    /**
     * Send SMS notification
     */
    @Async
    public boolean sendSMS(String phoneNumber, String message) {
        if (!notificationsEnabled) {
            return true; // Mock success
        }

        try {
            Map<String, Object> smsRequest = new HashMap<>();
            smsRequest.put("api_key", smsApiKey);
            smsRequest.put("sender", senderPhone);
            smsRequest.put("to", phoneNumber);
            smsRequest.put("message", message);
            smsRequest.put("type", "Transactional");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(smsRequest, headers);

            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                smsApiUrl + "/v2/send",
                HttpMethod.POST,
                entity,
                new org.springframework.core.ParameterizedTypeReference<Map<String, Object>>() {}
            );

            return response.getStatusCode() == HttpStatus.OK;

        } catch (Exception e) {
            System.err.println("SMS sending error: " + e.getMessage());
            return false;
        }
    }

    /**
     * Send Email notification
     */
    @Async
    public boolean sendEmail(String toEmail, String subject, String body, boolean isHtml) {
        if (!notificationsEnabled) {
            return true; // Mock success
        }

        try {
            Map<String, Object> emailRequest = new HashMap<>();
            emailRequest.put("api_key", emailApiKey);
            emailRequest.put("from", senderEmail);
            emailRequest.put("from_name", senderName);
            emailRequest.put("to", toEmail);
            emailRequest.put("subject", subject);
            emailRequest.put("body", body);
            emailRequest.put("type", isHtml ? "html" : "text");

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(emailRequest, headers);

            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                emailApiUrl + "/v2/send",
                HttpMethod.POST,
                entity,
                new org.springframework.core.ParameterizedTypeReference<Map<String, Object>>() {}
            );

            return response.getStatusCode() == HttpStatus.OK;

        } catch (Exception e) {
            System.err.println("Email sending error: " + e.getMessage());
            return false;
        }
    }

    /**
     * Send sale receipt via SMS
     */
    public boolean sendSaleReceiptSMS(FuelSaleEntity sale, String phoneNumber) {
        String message = String.format(
            "Dear Customer, Your fuel sale at %s: %sL - %s - ₹%.2f. Thank you! - %s",
            sale.getSaleDate().format(dateFormatter),
            sale.getQuantity(),
            sale.getFuelType().getName(),
            sale.getTotalAmount(),
            senderName
        );
        
        return sendSMS(phoneNumber, message);
    }

    /**
     * Send sale receipt via Email
     */
    public boolean sendSaleReceiptEmail(FuelSaleEntity sale, String email) {
        String subject = "Fuel Sale Receipt - " + sale.getId();
        String body = generateSaleReceiptEmailBody(sale);
        
        return sendEmail(email, subject, body, true);
    }

    /**
     * Send low stock alert
     */
    public boolean sendLowStockAlert(String tankName, Double currentStock, Double capacity, List<String> adminContacts) {
        String message = String.format(
            "ALERT: Low stock in %s. Current: %.2fL, Capacity: %.2fL. Please refill immediately.",
            tankName, currentStock, capacity
        );

        boolean allSent = true;
        for (String contact : adminContacts) {
            if (contact.contains("@")) {
                allSent &= sendEmail(contact, "Low Stock Alert", message, false);
            } else {
                allSent &= sendSMS(contact, message);
            }
        }

        return allSent;
    }

    /**
     * Send credit payment reminder
     */
    public boolean sendCreditPaymentReminder(CreditCustomerEntity customer, Double dueAmount) {
        String smsMessage = String.format(
            "Dear %s, Your outstanding payment is ₹%.2f. Please pay at your earliest convenience. - %s",
            customer.getName(), dueAmount, senderName
        );

        String emailSubject = "Payment Reminder - " + customer.getName();
        String emailBody = String.format(
            "<h2>Payment Reminder</h2>" +
            "<p>Dear %s,</p>" +
            "<p>Your outstanding payment amount is <strong>₹%.2f</strong>.</p>" +
            "<p>Please make the payment at your earliest convenience.</p>" +
            "<p>Thank you,<br/>%s</p>",
            customer.getName(), dueAmount, senderName
        );

        boolean smsSent = true;
        boolean emailSent = true;

        if (customer.getPhone() != null) {
            smsSent = sendSMS(customer.getPhone(), smsMessage);
        }

        if (customer.getEmail() != null) {
            emailSent = sendEmail(customer.getEmail(), emailSubject, emailBody, true);
        }

        return smsSent && emailSent;
    }

    /**
     * Send daily sales report
     */
    public boolean sendDailySalesReport(Map<String, Object> reportData, List<String> recipientEmails) {
        String subject = "Daily Sales Report - " + LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd-MM-yyyy"));
        String body = generateDailyReportEmailBody(reportData);

        boolean allSent = true;
        for (String email : recipientEmails) {
            allSent &= sendEmail(email, subject, body, true);
        }

        return allSent;
    }

    /**
     * Send system alerts
     */
    public boolean sendSystemAlert(String alertType, String message, List<String> adminContacts) {
        String subject = "System Alert - " + alertType;
        String smsMessage = "ALERT: " + message + " - " + senderName;

        boolean allSent = true;
        for (String contact : adminContacts) {
            if (contact.contains("@")) {
                allSent &= sendEmail(contact, subject, message, false);
            } else {
                allSent &= sendSMS(contact, smsMessage);
            }
        }

        return allSent;
    }

    /**
     * Send welcome message to new customer
     */
    public boolean sendWelcomeMessage(String customerName, String phone, String email) {
        String smsMessage = String.format(
            "Welcome %s! Thank you for choosing %s. We look forward to serving you.",
            customerName, senderName
        );

        String emailSubject = "Welcome to " + senderName;
        String emailBody = String.format(
            "<h2>Welcome to %s</h2>" +
            "<p>Dear %s,</p>" +
            "<p>Thank you for choosing us! We are committed to providing you with the best service.</p>" +
            "<p>Feel free to contact us for any assistance.</p>" +
            "<p>Thank you,<br/>%s Team</p>",
            senderName, customerName, senderName
        );

        boolean smsSent = true;
        boolean emailSent = true;

        if (phone != null) {
            smsSent = sendSMS(phone, smsMessage);
        }

        if (email != null) {
            emailSent = sendEmail(email, emailSubject, emailBody, true);
        }

        return smsSent && emailSent;
    }

    /**
     * Send promotional offers
     */
    public boolean sendPromotionalOffer(String offerMessage, List<String> customerContacts) {
        boolean allSent = true;
        for (String contact : customerContacts) {
            if (contact.contains("@")) {
                allSent &= sendEmail(contact, "Special Offer!", offerMessage, true);
            } else {
                allSent &= sendSMS(contact, offerMessage);
            }
        }
        return allSent;
    }

    // Helper methods
    private String generateSaleReceiptEmailBody(FuelSaleEntity sale) {
        return String.format(
            "<html><body>" +
            "<h2>Fuel Sale Receipt</h2>" +
            "<table>" +
            "<tr><td>Receipt No:</td><td>%s</td></tr>" +
            "<tr><td>Date:</td><td>%s</td></tr>" +
            "<tr><td>Dispenser:</td><td>%s</td></tr>" +
            "<tr><td>Fuel Type:</td><td>%s</td></tr>" +
            "<tr><td>Quantity:</td><td>%.2f L</td></tr>" +
            "<tr><td>Price/L:</td><td>₹%.2f</td></tr>" +
            "<tr><td>Total Amount:</td><td><strong>₹%.2f</strong></td></tr>" +
            "<tr><td>Payment Method:</td><td>%s</td></tr>" +
            "</table>" +
            "<p>Thank you for visiting!</p>" +
            "</body></html>",
            sale.getId(),
            sale.getSaleDate().format(dateFormatter),
            sale.getDispenser().getName(),
            sale.getFuelType().getName(),
            sale.getQuantity(),
            sale.getPricePerLiter(),
            sale.getTotalAmount(),
            sale.getPaymentMethod()
        );
    }

    private String generateDailyReportEmailBody(Map<String, Object> reportData) {
        StringBuilder body = new StringBuilder();
        body.append("<html><body>");
        body.append("<h2>Daily Sales Report</h2>");
        body.append("<h3>").append(LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd-MM-yyyy"))).append("</h3>");
        body.append("<table border='1'>");
        
        for (Map.Entry<String, Object> entry : reportData.entrySet()) {
            body.append("<tr>");
            body.append("<td>").append(entry.getKey()).append("</td>");
            body.append("<td>").append(entry.getValue()).append("</td>");
            body.append("</tr>");
        }
        
        body.append("</table>");
        body.append("<p>Report generated automatically.</p>");
        body.append("</body></html>");
        
        return body.toString();
    }

    /**
     * Get notification settings
     */
    public Map<String, Object> getNotificationSettings() {
        Map<String, Object> settings = new HashMap<>();
        settings.put("enabled", notificationsEnabled);
        settings.put("smsEnabled", true);
        settings.put("emailEnabled", true);
        settings.put("senderName", senderName);
        settings.put("senderEmail", senderEmail);
        settings.put("senderPhone", senderPhone);
        return settings;
    }

    /**
     * Test notification service
     */
    public boolean testNotificationService(String testContact) {
        String message = "Test message from PMS at " + LocalDateTime.now().format(dateFormatter);
        
        if (testContact.contains("@")) {
            return sendEmail(testContact, "Test Notification", message, false);
        } else {
            return sendSMS(testContact, message);
        }
    }
}
