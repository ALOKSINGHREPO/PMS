package com.pms.service;

import com.pms.dto.LoginDTO;
import com.pms.dto.LoginResponseDTO;
import com.pms.dto.TenantInfoDTO;
import com.pms.entity.RoleMasterEntity;
import com.pms.entity.RolePermissionEntity;
import com.pms.entity.UserMasterEntity;
import com.pms.repository.RoleMasterRepository;
import com.pms.repository.RolePermissionRepository;
import com.pms.repository.UserMasterRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private UserMasterRepository userMasterRepository;

    @Autowired
    private RoleMasterRepository roleMasterRepository;

    @Autowired
    private RolePermissionRepository rolePermissionRepository;

    @Override
    public LoginResponseDTO login(LoginDTO loginDTO) {
        UserMasterEntity user = userMasterRepository.findByUsername(loginDTO.getUsername())
            .orElseThrow(() -> new RuntimeException("Invalid username or password"));

        // Simple password check (in production, use bcrypt)
        if (!user.getPassword().equals(loginDTO.getPassword())) {
            throw new RuntimeException("Invalid username or password");
        }

        if (!user.getIsActive()) {
            throw new RuntimeException("User account is inactive");
        }

        // Check tenant is active
        if (user.getTenant() != null && !user.getTenant().getIsActive()) {
            throw new RuntimeException("Tenant account is inactive");
        }

        // Update last login
        user.setLastLogin(LocalDateTime.now());
        userMasterRepository.save(user);

        // Create response with token
        LoginResponseDTO response = new LoginResponseDTO();
        response.setId(user.getId());
        response.setUsername(user.getUsername());
        response.setEmail(user.getEmail());
        response.setFullName(user.getFullName());
        response.setRole(user.getRole().toString());
        response.setTenantId(user.getTenantId());
        response.setBranchId(user.getBranchId());
        response.setLastLogin(user.getLastLogin());
        
        // Add tenant information
        if (user.getTenant() != null) {
            TenantInfoDTO tenantInfo = new TenantInfoDTO();
            tenantInfo.setId(user.getTenant().getId());
            tenantInfo.setName(user.getTenant().getName());
            tenantInfo.setDisplayName(user.getTenant().getDisplayName());
            tenantInfo.setBusinessType(user.getTenant().getBusinessType() != null ? 
                user.getTenant().getBusinessType().toString() : null);
            tenantInfo.setSubscriptionPlan(user.getTenant().getSubscriptionPlan() != null ? 
                user.getTenant().getSubscriptionPlan().toString() : null);
            tenantInfo.setCurrencyCode(user.getTenant().getCurrencyCode());
            tenantInfo.setTimezone(user.getTenant().getTimezone());
            tenantInfo.setContactPerson(user.getTenant().getContactPerson());
            tenantInfo.setContactEmail(user.getTenant().getContactEmail());
            tenantInfo.setContactPhone(user.getTenant().getContactPhone());
            tenantInfo.setCity(user.getTenant().getCity());
            tenantInfo.setState(user.getTenant().getState());
            response.setTenant(tenantInfo);
        }
        
        // Generate simple token (in production, use JWT)
        String token = generateToken(user);
        response.setToken(token);

        // Fetch user permissions based on role
        List<String> permissions = getUserPermissions(user.getRole().toString());
        response.setPermissions(permissions);

        return response;
    }

    private List<String> getUserPermissions(String roleName) {
        try {
            RoleMasterEntity role = roleMasterRepository.findByName(roleName).orElse(null);
            if (role == null) {
                return List.of();
            }

            List<RolePermissionEntity> rolePermissions = rolePermissionRepository.findByRoleId(role.getId());
            return rolePermissions.stream()
                    .map(rp -> rp.getPermission().getName())
                    .collect(Collectors.toList());
        } catch (Exception e) {
            return List.of();
        }
    }

    @Override
    public boolean validateToken(String token) {
        try {
            // Simple token validation (in production, use JWT validation)
            String decoded = new String(Base64.getDecoder().decode(token));
            String[] parts = decoded.split(":");
            return parts.length == 2 && parts[1].equals("pms_token");
        } catch (Exception e) {
            return false;
        }
    }

    @Override
    public LoginResponseDTO getUserByToken(String token) {
        if (!validateToken(token)) {
            throw new RuntimeException("Invalid token");
        }

        // Decode token to get username
        String decoded = new String(Base64.getDecoder().decode(token));
        String[] parts = decoded.split(":");
        String username = parts[0];

        // Find user by username from token
        UserMasterEntity user = userMasterRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User not found"));

        LoginResponseDTO response = new LoginResponseDTO();
        response.setId(user.getId());
        response.setUsername(user.getUsername());
        response.setEmail(user.getEmail());
        response.setFullName(user.getFullName());
        response.setRole(user.getRole().toString());
        response.setTenantId(user.getTenantId());
        response.setBranchId(user.getBranchId());
        response.setToken(token);

        return response;
    }

    @Override
    public void logout(String token) {
        // In a real implementation, you might want to invalidate the token
        // For now, we'll just log it
        System.out.println("User logged out with token: " + token);
    }

    @Override
    public boolean verifyPassword(String username, String password) {
        try {
            UserMasterEntity user = userMasterRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
            
            // Simple password check (in production, use bcrypt)
            return user.getPassword().equals(password);
        } catch (Exception e) {
            return false;
        }
    }

    @Override
    public LoginResponseDTO authenticate(String username, String password) {
        LoginDTO loginDTO = new LoginDTO();
        loginDTO.setUsername(username);
        loginDTO.setPassword(password);
        return login(loginDTO);
    }

    private String generateToken(UserMasterEntity user) {
        // Simple token generation (in production, use JWT)
        return Base64.getEncoder().encodeToString((user.getUsername() + ":pms_token").getBytes());
    }
}
