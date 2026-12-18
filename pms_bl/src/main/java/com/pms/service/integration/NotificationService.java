
package com.pms.service.integration;

import com.pms.entity.CreditCustomerEntity;
import com.pms.entity.FuelSaleEntity;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class NotificationService {

    // =========================================================
    // CONFIGURATION
    // =========================================================

    @Value("${sms.api.url:https://api.smsprovider.com}")
    private String smsApiUrl;

    @Value("${sms.api.key:}")
    private String smsApiKey;

    @Value("${email.api.url:https://api.emailprovider.com}")
    private String emailApiUrl;

    @Value("${email.api.key:}")
    private String emailApiKey;

    @Value("${notification.enabled:true}")
    private boolean notificationsEnabled;

    @Value("${notification.sender.name:PMS}")
    private String senderName;

    @Value("${notification.sender.email:noreply@pms.com}")
    private String senderEmail;

    @Value("${notification.sender.phone:+919876543210}")
    private String senderPhone;


    // =========================================================
    // FIELDS
    // =========================================================

    private final RestTemplate restTemplate;

    private final DateTimeFormatter dateFormatter =
            DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm:ss");


    // =========================================================
    // CONSTRUCTOR
    // =========================================================

    public NotificationService() {
        this.restTemplate = new RestTemplate();
    }


    // =========================================================
    // SEND SMS
    // =========================================================

    @Async
    public boolean sendSMS(
            String phoneNumber,
            String message) {

        if (!notificationsEnabled) {
            return true;
        }

        if (phoneNumber == null ||
                phoneNumber.trim().isEmpty()) {

            return false;
        }

        try {

            Map<String, Object> smsRequest =
                    new HashMap<>();

            smsRequest.put(
                    "api_key",
                    smsApiKey
            );

            smsRequest.put(
                    "sender",
                    senderPhone
            );

            smsRequest.put(
                    "to",
                    phoneNumber
            );

            smsRequest.put(
                    "message",
                    message
            );

            smsRequest.put(
                    "type",
                    "Transactional"
            );


            HttpHeaders headers =
                    new HttpHeaders();

            headers.setContentType(
                    MediaType.APPLICATION_JSON
            );


            HttpEntity<Map<String, Object>> entity =
                    new HttpEntity<>(
                            smsRequest,
                            headers
                    );


            ResponseEntity<Map<String, Object>> response =
                    restTemplate.exchange(
                            smsApiUrl + "/v2/send",
                            HttpMethod.POST,
                            entity,
                            new org.springframework.core.ParameterizedTypeReference<
                                    Map<String, Object>>() {
                            }
                    );


            return response.getStatusCode()
                    == HttpStatus.OK;


        } catch (Exception e) {

            System.err.println(
                    "SMS sending error: "
                            + e.getMessage()
            );

            return false;
        }
    }


    // =========================================================
    // SEND EMAIL
    // =========================================================

    @Async
    public boolean sendEmail(
            String toEmail,
            String subject,
            String body,
            boolean isHtml) {

        if (!notificationsEnabled) {
            return true;
        }

        if (toEmail == null ||
                toEmail.trim().isEmpty()) {

            return false;
        }

        try {

            Map<String, Object> emailRequest =
                    new HashMap<>();

            emailRequest.put(
                    "api_key",
                    emailApiKey
            );

            emailRequest.put(
                    "from",
                    senderEmail
            );

            emailRequest.put(
                    "from_name",
                    senderName
            );

            emailRequest.put(
                    "to",
                    toEmail
            );

            emailRequest.put(
                    "subject",
                    subject
            );

            emailRequest.put(
                    "body",
                    body
            );

            emailRequest.put(
                    "type",
                    isHtml ? "html" : "text"
            );


            HttpHeaders headers =
                    new HttpHeaders();

            headers.setContentType(
                    MediaType.APPLICATION_JSON
            );


            HttpEntity<Map<String, Object>> entity =
                    new HttpEntity<>(
                            emailRequest,
                            headers
                    );


            ResponseEntity<Map<String, Object>> response =
                    restTemplate.exchange(
                            emailApiUrl + "/v2/send",
                            HttpMethod.POST,
                            entity,
                            new org.springframework.core.ParameterizedTypeReference<
                                    Map<String, Object>>() {
                            }
                    );


            return response.getStatusCode()
                    == HttpStatus.OK;


        } catch (Exception e) {

            System.err.println(
                    "Email sending error: "
                            + e.getMessage()
            );

            return false;
        }
    }


    // =========================================================
    // SALE RECEIPT SMS
    // =========================================================

    public boolean sendSaleReceiptSMS(
            FuelSaleEntity sale,
            String phoneNumber) {

        if (sale == null) {
            return false;
        }

        String message =
                String.format(
                        "Dear Customer, Your fuel sale at %s: %sL - %s - ₹%.2f. Thank you! - %s",
                        sale.getSaleDate()
                                .format(dateFormatter),
                        sale.getQuantity(),
                        sale.getFuelType().getName(),
                        sale.getTotalAmount(),
                        senderName
                );

        return sendSMS(
                phoneNumber,
                message
        );
    }


    // =========================================================
    // SALE RECEIPT EMAIL
    // =========================================================

    public boolean sendSaleReceiptEmail(
            FuelSaleEntity sale,
            String email) {

        if (sale == null) {
            return false;
        }

        String subject =
                "Fuel Sale Receipt - "
                        + sale.getId();

        String body =
                generateSaleReceiptEmailBody(
                        sale
                );

        return sendEmail(
                email,
                subject,
                body,
                true
        );
    }


    // =========================================================
    // LOW STOCK ALERT
    // =========================================================

    public boolean sendLowStockAlert(
            String tankName,
            Double currentStock,
            Double capacity,
            List<String> adminContacts) {

        String message =
                String.format(
                        "ALERT: Low stock in %s. Current: %.2fL, Capacity: %.2fL. Please refill immediately.",
                        tankName,
                        currentStock,
                        capacity
                );


        boolean allSent = true;


        if (adminContacts == null) {
            return false;
        }


        for (String contact : adminContacts) {

            if (contact == null ||
                    contact.trim().isEmpty()) {

                continue;
            }


            if (contact.contains("@")) {

                allSent &=
                        sendEmail(
                                contact,
                                "Low Stock Alert",
                                message,
                                false
                        );

            } else {

                allSent &=
                        sendSMS(
                                contact,
                                message
                        );
            }
        }


        return allSent;
    }


    // =========================================================
    // CREDIT PAYMENT REMINDER
    // =========================================================

    public boolean sendCreditPaymentReminder(
            CreditCustomerEntity customer,
            Double dueAmount) {

        if (customer == null) {
            return false;
        }


        double amount =
                dueAmount != null
                        ? dueAmount
                        : 0.0;


        // -----------------------------------------------------
        // IMPORTANT:
        //
        // CreditCustomerEntity has:
        //
        // customerName
        // mobile
        // email
        //
        // It does NOT have:
        //
        // name
        // phone
        // -----------------------------------------------------

        String customerName =
                customer.getCustomerName() != null
                        ? customer.getCustomerName()
                        : "Customer";


        String mobile =
                customer.getMobile();


        String email =
                customer.getEmail();


        // -----------------------------------------------------
        // SMS MESSAGE
        // -----------------------------------------------------

        String smsMessage =
                String.format(
                        "Dear %s, Your outstanding payment is ₹%.2f. Please pay at your earliest convenience. - %s",
                        customerName,
                        amount,
                        senderName
                );


        // -----------------------------------------------------
        // EMAIL
        // -----------------------------------------------------

        String emailSubject =
                "Payment Reminder - "
                        + customerName;


        String emailBody =
                String.format(
                        "<html>" +
                        "<body>" +

                        "<h2>Payment Reminder</h2>" +

                        "<p>Dear %s,</p>" +

                        "<p>" +
                        "Your outstanding payment amount is " +
                        "<strong>₹%.2f</strong>." +
                        "</p>" +

                        "<p>" +
                        "Please make the payment at your earliest convenience." +
                        "</p>" +

                        "<p>" +
                        "Thank you,<br/>" +
                        "%s" +
                        "</p>" +

                        "</body>" +
                        "</html>",

                        customerName,
                        amount,
                        senderName
                );


        // -----------------------------------------------------
        // SEND SMS
        // -----------------------------------------------------

        boolean smsSent = true;


        if (mobile != null &&
                !mobile.trim().isEmpty()) {

            smsSent =
                    sendSMS(
                            mobile,
                            smsMessage
                    );
        }


        // -----------------------------------------------------
        // SEND EMAIL
        // -----------------------------------------------------

        boolean emailSent = true;


        if (email != null &&
                !email.trim().isEmpty()) {

            emailSent =
                    sendEmail(
                            email,
                            emailSubject,
                            emailBody,
                            true
                    );
        }


        return smsSent && emailSent;
    }


    // =========================================================
    // DAILY SALES REPORT
    // =========================================================

    public boolean sendDailySalesReport(
            Map<String, Object> reportData,
            List<String> recipientEmails) {

        String subject =
                "Daily Sales Report - "
                        + LocalDateTime.now()
                        .format(
                                DateTimeFormatter.ofPattern(
                                        "dd-MM-yyyy"
                                )
                        );


        String body =
                generateDailyReportEmailBody(
                        reportData
                );


        boolean allSent = true;


        if (recipientEmails == null) {
            return false;
        }


        for (String email : recipientEmails) {

            if (email == null ||
                    email.trim().isEmpty()) {

                continue;
            }


            allSent &=
                    sendEmail(
                            email,
                            subject,
                            body,
                            true
                    );
        }


        return allSent;
    }


    // =========================================================
    // SYSTEM ALERT
    // =========================================================

    public boolean sendSystemAlert(
            String alertType,
            String message,
            List<String> adminContacts) {

        String subject =
                "System Alert - "
                        + alertType;


        String smsMessage =
                "ALERT: "
                        + message
                        + " - "
                        + senderName;


        boolean allSent = true;


        if (adminContacts == null) {
            return false;
        }


        for (String contact : adminContacts) {

            if (contact == null ||
                    contact.trim().isEmpty()) {

                continue;
            }


            if (contact.contains("@")) {

                allSent &=
                        sendEmail(
                                contact,
                                subject,
                                message,
                                false
                        );

            } else {

                allSent &=
                        sendSMS(
                                contact,
                                smsMessage
                        );
            }
        }


        return allSent;
    }


    // =========================================================
    // WELCOME MESSAGE
    // =========================================================

    public boolean sendWelcomeMessage(
            String customerName,
            String phone,
            String email) {

        String safeCustomerName =
                customerName != null &&
                        !customerName.trim().isEmpty()
                        ? customerName
                        : "Customer";


        String smsMessage =
                String.format(
                        "Welcome %s! Thank you for choosing %s. We look forward to serving you.",
                        safeCustomerName,
                        senderName
                );


        String emailSubject =
                "Welcome to "
                        + senderName;


        String emailBody =
                String.format(
                        "<html>" +
                        "<body>" +

                        "<h2>Welcome to %s</h2>" +

                        "<p>Dear %s,</p>" +

                        "<p>" +
                        "Thank you for choosing us! " +
                        "We are committed to providing you with the best service." +
                        "</p>" +

                        "<p>" +
                        "Feel free to contact us for any assistance." +
                        "</p>" +

                        "<p>" +
                        "Thank you,<br/>" +
                        "%s Team" +
                        "</p>" +

                        "</body>" +
                        "</html>",

                        senderName,
                        safeCustomerName,
                        senderName
                );


        boolean smsSent = true;
        boolean emailSent = true;


        if (phone != null &&
                !phone.trim().isEmpty()) {

            smsSent =
                    sendSMS(
                            phone,
                            smsMessage
                    );
        }


        if (email != null &&
                !email.trim().isEmpty()) {

            emailSent =
                    sendEmail(
                            email,
                            emailSubject,
                            emailBody,
                            true
                    );
        }


        return smsSent && emailSent;
    }


    // =========================================================
    // PROMOTIONAL OFFER
    // =========================================================

    public boolean sendPromotionalOffer(
            String offerMessage,
            List<String> customerContacts) {

        boolean allSent = true;


        if (customerContacts == null) {
            return false;
        }


        for (String contact : customerContacts) {

            if (contact == null ||
                    contact.trim().isEmpty()) {

                continue;
            }


            if (contact.contains("@")) {

                allSent &=
                        sendEmail(
                                contact,
                                "Special Offer!",
                                offerMessage,
                                true
                        );

            } else {

                allSent &=
                        sendSMS(
                                contact,
                                offerMessage
                        );
            }
        }


        return allSent;
    }


    // =========================================================
    // SALE RECEIPT EMAIL BODY
    // =========================================================

    private String generateSaleReceiptEmailBody(
            FuelSaleEntity sale) {

        return String.format(

                "<html>" +
                "<body>" +

                "<h2>Fuel Sale Receipt</h2>" +

                "<table border='1' cellpadding='5' cellspacing='0'>" +

                "<tr>" +
                "<td>Receipt No:</td>" +
                "<td>%s</td>" +
                "</tr>" +

                "<tr>" +
                "<td>Date:</td>" +
                "<td>%s</td>" +
                "</tr>" +

                "<tr>" +
                "<td>Dispenser:</td>" +
                "<td>%s</td>" +
                "</tr>" +

                "<tr>" +
                "<td>Fuel Type:</td>" +
                "<td>%s</td>" +
                "</tr>" +

                "<tr>" +
                "<td>Quantity:</td>" +
                "<td>%.2f L</td>" +
                "</tr>" +

                "<tr>" +
                "<td>Price/L:</td>" +
                "<td>₹%.2f</td>" +
                "</tr>" +

                "<tr>" +
                "<td>Total Amount:</td>" +
                "<td><strong>₹%.2f</strong></td>" +
                "</tr>" +

                "<tr>" +
                "<td>Payment Method:</td>" +
                "<td>%s</td>" +
                "</tr>" +

                "</table>" +

                "<p>Thank you for visiting!</p>" +

                "</body>" +
                "</html>",

                sale.getId(),

                sale.getSaleDate()
                        .format(dateFormatter),

                sale.getDispenser()
                        .getName(),

                sale.getFuelType()
                        .getName(),

                sale.getQuantity(),

                sale.getPricePerLiter(),

                sale.getTotalAmount(),

                sale.getPaymentMethod()
        );
    }


    // =========================================================
    // DAILY REPORT EMAIL BODY
    // =========================================================

    private String generateDailyReportEmailBody(
            Map<String, Object> reportData) {

        StringBuilder body =
                new StringBuilder();


        body.append(
                "<html><body>"
        );


        body.append(
                "<h2>Daily Sales Report</h2>"
        );


        body.append(
                "<h3>"
        );

        body.append(
                LocalDateTime.now()
                        .format(
                                DateTimeFormatter.ofPattern(
                                        "dd-MM-yyyy"
                                )
                        )
        );

        body.append(
                "</h3>"
        );


        body.append(
                "<table border='1' cellpadding='5' cellspacing='0'>"
        );


        if (reportData != null) {

            for (
                    Map.Entry<String, Object> entry
                    : reportData.entrySet()
            ) {

                body.append(
                        "<tr>"
                );


                body.append(
                        "<td>"
                );

                body.append(
                        entry.getKey()
                );

                body.append(
                        "</td>"
                );


                body.append(
                        "<td>"
                );

                body.append(
                        entry.getValue()
                );

                body.append(
                        "</td>"
                );


                body.append(
                        "</tr>"
                );
            }
        }


        body.append(
                "</table>"
        );


        body.append(
                "<p>Report generated automatically.</p>"
        );


        body.append(
                "</body></html>"
        );


        return body.toString();
    }


    // =========================================================
    // NOTIFICATION SETTINGS
    // =========================================================

    public Map<String, Object> getNotificationSettings() {

        Map<String, Object> settings =
                new HashMap<>();


        settings.put(
                "enabled",
                notificationsEnabled
        );

        settings.put(
                "smsEnabled",
                true
        );

        settings.put(
                "emailEnabled",
                true
        );

        settings.put(
                "senderName",
                senderName
        );

        settings.put(
                "senderEmail",
                senderEmail
        );

        settings.put(
                "senderPhone",
                senderPhone
        );


        return settings;
    }


    // =========================================================
    // TEST NOTIFICATION SERVICE
    // =========================================================

    public boolean testNotificationService(
            String testContact) {

        if (testContact == null ||
                testContact.trim().isEmpty()) {

            return false;
        }


        String message =
                "Test message from PMS at "
                        + LocalDateTime.now()
                        .format(dateFormatter);


        if (testContact.contains("@")) {

            return sendEmail(
                    testContact,
                    "Test Notification",
                    message,
                    false
            );

        } else {

            return sendSMS(
                    testContact,
                    message
            );
        }
    }
}

