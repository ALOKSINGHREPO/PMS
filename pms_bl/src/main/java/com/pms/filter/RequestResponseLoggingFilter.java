package com.pms.filter;

import lombok.extern.slf4j.Slf4j;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import org.springframework.web.util.ContentCachingRequestWrapper;
import org.springframework.web.util.ContentCachingResponseWrapper;

import javax.servlet.FilterChain;
import javax.servlet.ServletException;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;

@Slf4j
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class RequestResponseLoggingFilter extends OncePerRequestFilter {

    private static final int MAX_BODY_LENGTH = 5000;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        long startTime = System.currentTimeMillis();

        ContentCachingRequestWrapper wrappedRequest = new ContentCachingRequestWrapper(request);
        ContentCachingResponseWrapper wrappedResponse = new ContentCachingResponseWrapper(response);

        try {
            log.info("[REQUEST] {} {}?{} | IP: {} | Headers: tenant={}, branch={}",
                    wrappedRequest.getMethod(),
                    wrappedRequest.getRequestURI(),
                    getQueryString(wrappedRequest),
                    getClientIp(wrappedRequest),
                    wrappedRequest.getHeader("X-Tenant-ID"),
                    wrappedRequest.getHeader("X-Branch-ID"));

            log.debug("[REQUEST BODY] {}", getRequestBody(wrappedRequest));

            filterChain.doFilter(wrappedRequest, wrappedResponse);
        } finally {
            long duration = System.currentTimeMillis() - startTime;

            log.info("[RESPONSE] {} {}?{} | Status: {} | Time: {}ms",
                    wrappedRequest.getMethod(),
                    wrappedRequest.getRequestURI(),
                    getQueryString(wrappedRequest),
                    wrappedResponse.getStatus(),
                    duration);

            log.debug("[RESPONSE BODY] {}", getResponseBody(wrappedResponse));

            wrappedResponse.copyBodyToResponse();
        }
    }

    private String getQueryString(HttpServletRequest request) {
        String query = request.getQueryString();
        return query != null ? query : "";
    }

    private String getRequestBody(ContentCachingRequestWrapper request) {
        byte[] buf = request.getContentAsByteArray();
        if (buf.length == 0) {
            return "-";
        }
        return safeBody(buf, request.getCharacterEncoding());
    }

    private String getResponseBody(ContentCachingResponseWrapper response) {
        byte[] buf = response.getContentAsByteArray();
        if (buf.length == 0) {
            return "-";
        }
        return safeBody(buf, response.getCharacterEncoding());
    }

    private String safeBody(byte[] content, String encoding) {
        try {
            String charset = (encoding != null) ? encoding : StandardCharsets.UTF_8.name();
            String body = new String(content, charset).replaceAll("\\s+", " ").trim();
            return body.length() > MAX_BODY_LENGTH
                    ? body.substring(0, MAX_BODY_LENGTH) + "... [truncated]"
                    : body;
        } catch (Exception e) {
            return "[binary/non-readable content]";
        }
    }

    private String getClientIp(HttpServletRequest request) {
        String ip = request.getHeader("X-Forwarded-For");
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getHeader("WL-Proxy-Client-IP");
        }
        if (ip == null || ip.isEmpty() || "unknown".equalsIgnoreCase(ip)) {
            ip = request.getRemoteAddr();
        }
        return ip.split(",")[0].trim();
    }
}
