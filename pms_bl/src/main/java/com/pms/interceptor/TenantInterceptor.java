package com.pms.interceptor;

import com.pms.entity.UserMasterEntity;
import com.pms.repository.UserMasterRepository;
import com.pms.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;
import java.util.Base64;

@Component
public class TenantInterceptor implements HandlerInterceptor {

    @Autowired
    private AuthService authService;

    @Autowired
    private UserMasterRepository userMasterRepository;

    private static final ThreadLocal<TenantContext> tenantContext = new ThreadLocal<>();

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        // Extract tenant context from headers or token
        String tenantIdHeader = request.getHeader("X-Tenant-ID");
        String branchIdHeader = request.getHeader("X-Branch-ID");
        String authorizationHeader = request.getHeader("Authorization");

        if (tenantIdHeader != null && branchIdHeader != null) {
            // Direct headers from frontend
            setTenantContext(Long.parseLong(tenantIdHeader), Long.parseLong(branchIdHeader));
        } else if (authorizationHeader != null && authorizationHeader.startsWith("Bearer ")) {
            // Extract from token
            String token = authorizationHeader.substring(7);
            try {
                if (authService.validateToken(token)) {
                    // Extract user info from token (simple implementation)
                    String[] tokenParts = new String(Base64.getDecoder().decode(token)).split(":");
                    if (tokenParts.length >= 2) {
                        String username = tokenParts[0];
                        UserMasterEntity user = userMasterRepository.findByUsername(username).orElse(null);
                        if (user != null) {
                            setTenantContext(user.getTenantId(), user.getBranchId());
                        }
                    }
                }
            } catch (Exception e) {
                // Token validation failed
                response.sendError(HttpServletResponse.SC_UNAUTHORIZED, "Invalid token");
                return false;
            }
        }

        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) throws Exception {
        // Clear tenant context after request completes
        tenantContext.remove();
    }

    public static void setTenantContext(Long tenantId, Long branchId) {
        tenantContext.set(new TenantContext(tenantId, branchId));
    }

    public static TenantContext getTenantContext() {
        return tenantContext.get();
    }

    public static class TenantContext {
        private final Long tenantId;
        private final Long branchId;

        public TenantContext(Long tenantId, Long branchId) {
            this.tenantId = tenantId;
            this.branchId = branchId;
        }

        public Long getTenantId() {
            return tenantId;
        }

        public Long getBranchId() {
            return branchId;
        }
    }
}
