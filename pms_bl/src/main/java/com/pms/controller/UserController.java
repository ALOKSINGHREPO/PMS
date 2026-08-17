package com.pms.controller;

import com.pms.dto.UserDTO;
import com.pms.entity.BranchDetailsEntity;
import com.pms.entity.TenantDetailsEntity;
import com.pms.entity.UserMasterEntity;
import com.pms.repository.BranchRepository;
import com.pms.repository.TenantRepository;
import com.pms.repository.UserMasterRepository;
import com.pms.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.servlet.http.HttpServletRequest;
import java.util.List;

@RestController
@Tag(name = "User Management", description = "User CRUD operations")
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserMasterRepository userRepository;

    @Autowired
    private AuthService authService;

    @Autowired
    private TenantRepository tenantRepository;

    @Autowired
    private BranchRepository branchRepository;

    @Operation(summary = "Get all users")
    @GetMapping
    public ResponseEntity<List<UserMasterEntity>> getAllUsers(HttpServletRequest request) {
        UserMasterEntity currentUser = getCurrentUser(request);
        if (currentUser == null) {
            return ResponseEntity.status(401).build();
        }

        List<UserMasterEntity> users;
        if (currentUser.getRole() == UserMasterEntity.UserRole.ADMIN) {
            users = userRepository.findAll();
        } else {
            // TENANT_OWNER and MANAGER can only see users from their tenant
            users = userRepository.findByTenantId(currentUser.getTenantId());
        }
        return ResponseEntity.ok(users);
    }

    @Operation(summary = "Get user by ID")
    @GetMapping("/{id}")
    public ResponseEntity<UserMasterEntity> getUserById(@PathVariable Long id, HttpServletRequest request) {
        UserMasterEntity currentUser = getCurrentUser(request);
        if (currentUser == null) {
            return ResponseEntity.status(401).build();
        }

        UserMasterEntity user = userRepository.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        // Non-admin users can only view users from their tenant
        if (currentUser.getRole() != UserMasterEntity.UserRole.ADMIN &&
            (user.getTenant() == null || !user.getTenant().getId().equals(currentUser.getTenantId()))) {
            return ResponseEntity.status(403).build();
        }

        return ResponseEntity.ok(user);
    }

    @Operation(summary = "Create user")
    @PostMapping
    public ResponseEntity<?> createUser(@RequestBody UserDTO userDTO, HttpServletRequest request) {
        UserMasterEntity currentUser = getCurrentUser(request);
        if (currentUser == null) {
            return ResponseEntity.status(401).body("{\"message\":\"Unauthorized\"}");
        }

        // Convert DTO to Entity
        UserMasterEntity user = new UserMasterEntity();
        user.setUsername(userDTO.getUsername());
        user.setPassword(userDTO.getPassword());
        user.setEmail(userDTO.getEmail());
        user.setFullName(userDTO.getFullName());
        user.setIsActive(userDTO.getIsActive() != null ? userDTO.getIsActive() : true);

        // Set role from string
        if (userDTO.getRole() != null) {
            try {
                user.setRole(UserMasterEntity.UserRole.valueOf(userDTO.getRole().toUpperCase()));
            } catch (IllegalArgumentException e) {
                return ResponseEntity.badRequest().body("{\"message\":\"Invalid role: " + userDTO.getRole() + "\"}");
            }
        }

        // Set tenant
        if (userDTO.getTenant_id() != null) {
            TenantDetailsEntity tenant = tenantRepository.findById(userDTO.getTenant_id()).orElse(null);
            if (tenant == null) {
                return ResponseEntity.badRequest().body("{\"message\":\"Tenant not found\"}");
            }
            user.setTenant(tenant);
        }

        // Set branch
        if (userDTO.getBranch_id() != null) {
            BranchDetailsEntity branch = branchRepository.findById(userDTO.getBranch_id()).orElse(null);
            if (branch == null) {
                return ResponseEntity.badRequest().body("{\"message\":\"Branch not found\"}");
            }
            user.setBranch(branch);
        }

        // Role-based restrictions
        if (!canCreateUser(currentUser, user)) {
            return ResponseEntity.status(403).body("{\"message\":\"You are not authorized to create a user with this role\"}");
        }

        // Tenant-based restrictions
        if (currentUser.getRole() != UserMasterEntity.UserRole.ADMIN) {
            if (user.getTenant() == null || !user.getTenant().getId().equals(currentUser.getTenantId())) {
                return ResponseEntity.status(403).body("{\"message\":\"You can only create users for your tenant\"}");
            }
        }

        // Manager can only create users for their branch
        if (currentUser.getRole() == UserMasterEntity.UserRole.MANAGER) {
            if (user.getBranch() == null || !user.getBranch().getId().equals(currentUser.getBranchId())) {
                return ResponseEntity.status(403).body("{\"message\":\"You can only create users for your branch\"}");
            }
        }

        try {
            UserMasterEntity savedUser = userRepository.save(user);
            return ResponseEntity.ok(savedUser);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("{\"message\":\"Failed to create user: " + e.getMessage() + "\"}");
        }
    }

    @Operation(summary = "Update user")
    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id, @RequestBody UserMasterEntity user, HttpServletRequest request) {
        UserMasterEntity currentUser = getCurrentUser(request);
        if (currentUser == null) {
            return ResponseEntity.status(401).body("{\"message\":\"Unauthorized\"}");
        }

        UserMasterEntity existingUser = userRepository.findById(id).orElse(null);
        if (existingUser == null) {
            return ResponseEntity.notFound().build();
        }

        // Role-based restrictions
        if (!canUpdateUser(currentUser, existingUser, user)) {
            return ResponseEntity.status(403).body("{\"message\":\"You are not authorized to update this user\"}");
        }

        // Tenant-based restrictions
        if (currentUser.getRole() != UserMasterEntity.UserRole.ADMIN &&
            (existingUser.getTenant() == null || !existingUser.getTenant().getId().equals(currentUser.getTenantId()))) {
            return ResponseEntity.status(403).body("{\"message\":\"You can only update users from your tenant\"}");
        }

        try {
            user.setId(id);
            UserMasterEntity updatedUser = userRepository.save(user);
            return ResponseEntity.ok(updatedUser);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("{\"message\":\"Failed to update user: " + e.getMessage() + "\"}");
        }
    }

    @Operation(summary = "Delete user")
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id, HttpServletRequest request) {
        UserMasterEntity currentUser = getCurrentUser(request);
        if (currentUser == null) {
            return ResponseEntity.status(401).body("{\"message\":\"Unauthorized\"}");
        }

        UserMasterEntity user = userRepository.findById(id).orElse(null);
        if (user == null) {
            return ResponseEntity.notFound().build();
        }

        // Only ADMIN can delete users
        if (currentUser.getRole() != UserMasterEntity.UserRole.ADMIN) {
            return ResponseEntity.status(403).body("{\"message\":\"Only admins can delete users\"}");
        }

        try {
            userRepository.deleteById(id);
            return ResponseEntity.ok().body("{\"message\":\"User deleted successfully\"}");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("{\"message\":\"Failed to delete user\"}");
        }
    }

    private UserMasterEntity getCurrentUser(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return null;
        }
        String token = authHeader.substring(7);
        try {
            com.pms.dto.LoginResponseDTO userDto = authService.getUserByToken(token);
            if (userDto == null) return null;
            return userRepository.findByUsername(userDto.getUsername()).orElse(null);
        } catch (Exception e) {
            return null;
        }
    }

    private boolean canCreateUser(UserMasterEntity currentUser, UserMasterEntity newUser) {
        UserMasterEntity.UserRole currentRole = currentUser.getRole();
        UserMasterEntity.UserRole newRole = newUser.getRole();

        switch (currentRole) {
            case ADMIN:
                // Admin can create TENANT_OWNER, MANAGER, and ATTENDANT
                return newRole == UserMasterEntity.UserRole.TENANT_OWNER ||
                       newRole == UserMasterEntity.UserRole.MANAGER ||
                       newRole == UserMasterEntity.UserRole.ATTENDANT;
            case TENANT_OWNER:
                // Tenant owner can create MANAGER and ATTENDANT
                return newRole == UserMasterEntity.UserRole.MANAGER ||
                       newRole == UserMasterEntity.UserRole.ATTENDANT;
            case MANAGER:
                // Manager can create ATTENDANT
                return newRole == UserMasterEntity.UserRole.ATTENDANT;
            case ATTENDANT:
                // Attendant cannot create users
                return false;
            default:
                return false;
        }
    }

    private boolean canUpdateUser(UserMasterEntity currentUser, UserMasterEntity existingUser, UserMasterEntity updatedUser) {
        UserMasterEntity.UserRole currentRole = currentUser.getRole();
        UserMasterEntity.UserRole existingRole = existingUser.getRole();
        UserMasterEntity.UserRole newRole = updatedUser.getRole();

        // Prevent privilege escalation
        if (newRole != null && newRole != existingRole) {
            switch (currentRole) {
                case ADMIN:
                    // Admin can change roles but not to ADMIN
                    if (newRole == UserMasterEntity.UserRole.ADMIN) return false;
                    break;
                case TENANT_OWNER:
                    // Tenant owner can only assign MANAGER
                    if (newRole != UserMasterEntity.UserRole.MANAGER) return false;
                    break;
                case MANAGER:
                    // Manager cannot change roles
                    return false;
                default:
                    return false;
            }
        }

        // Users cannot update their own role
        if (currentUser.getId().equals(existingUser.getId()) && newRole != null && newRole != existingRole) {
            return false;
        }

        return true;
    }
}
