package com.pms.controller;

import com.pms.entity.PermissionMasterEntity;
import com.pms.entity.RoleMasterEntity;
import com.pms.entity.RolePermissionEntity;
import com.pms.repository.PermissionMasterRepository;
import com.pms.repository.RoleMasterRepository;
import com.pms.repository.RolePermissionRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@Tag(name = "Role Management", description = "Role CRUD operations")
@RequestMapping("/api/roles")
@CrossOrigin(origins = "*")
public class RoleController {

    @Autowired
    private RoleMasterRepository roleRepository;

    @Autowired
    private PermissionMasterRepository permissionRepository;

    @Autowired
    private RolePermissionRepository rolePermissionRepository;

    @Operation(summary = "Get all active roles")
    @GetMapping
    public ResponseEntity<List<RoleMasterEntity>> getAllRoles() {
        List<RoleMasterEntity> roles = roleRepository.findByIsActiveTrue();
        return ResponseEntity.ok(roles);
    }

    @Operation(summary = "Get role by ID")
    @GetMapping("/{id}")
    public ResponseEntity<RoleMasterEntity> getRoleById(@PathVariable Long id) {
        RoleMasterEntity role = roleRepository.findById(id).orElse(null);
        if (role == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(role);
    }

    @Operation(summary = "Create role")
    @PostMapping
    public ResponseEntity<?> createRole(@RequestBody RoleMasterEntity role) {
        if (roleRepository.existsByName(role.getName())) {
            return ResponseEntity.badRequest().body("{\"message\":\"Role name already exists\"}");
        }
        role.setCreatedAt(LocalDateTime.now());
        role.setUpdatedAt(LocalDateTime.now());
        RoleMasterEntity savedRole = roleRepository.save(role);
        return ResponseEntity.ok(savedRole);
    }

    @Operation(summary = "Update role")
    @PutMapping("/{id}")
    public ResponseEntity<?> updateRole(@PathVariable Long id, @RequestBody RoleMasterEntity role) {
        RoleMasterEntity existingRole = roleRepository.findById(id).orElse(null);
        if (existingRole == null) {
            return ResponseEntity.notFound().build();
        }

        if (!existingRole.getName().equals(role.getName()) && roleRepository.existsByName(role.getName())) {
            return ResponseEntity.badRequest().body("{\"message\":\"Role name already exists\"}");
        }

        role.setId(id);
        role.setCreatedAt(existingRole.getCreatedAt());
        role.setUpdatedAt(LocalDateTime.now());
        RoleMasterEntity updatedRole = roleRepository.save(role);
        return ResponseEntity.ok(updatedRole);
    }

    @Operation(summary = "Delete role")
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteRole(@PathVariable Long id) {
        RoleMasterEntity role = roleRepository.findById(id).orElse(null);
        if (role == null) {
            return ResponseEntity.notFound().build();
        }
        rolePermissionRepository.deleteByRoleId(id);
        roleRepository.deleteById(id);
        return ResponseEntity.ok().body("{\"message\":\"Role deleted successfully\"}");
    }

    @Operation(summary = "Assign permissions to role")
    @PostMapping("/{roleId}/permissions")
    public ResponseEntity<?> assignPermissions(@PathVariable Long roleId, @RequestBody List<Long> permissionIds) {
        RoleMasterEntity role = roleRepository.findById(roleId).orElse(null);
        if (role == null) {
            return ResponseEntity.notFound().build();
        }

        rolePermissionRepository.deleteByRoleId(roleId);

        List<RolePermissionEntity> rolePermissions = new ArrayList<>();
        for (Long permissionId : permissionIds) {
            PermissionMasterEntity permission = permissionRepository.findById(permissionId).orElse(null);
            if (permission != null) {
                RolePermissionEntity rp = new RolePermissionEntity(role, permission);
                rolePermissions.add(rp);
            }
        }

        rolePermissionRepository.saveAll(rolePermissions);
        return ResponseEntity.ok().body("{\"message\":\"Permissions assigned successfully\"}");
    }

    @Operation(summary = "Get permissions for a role")
    @GetMapping("/{roleId}/permissions")
    public ResponseEntity<List<PermissionMasterEntity>> getRolePermissions(@PathVariable Long roleId) {
        List<RolePermissionEntity> rolePermissions = rolePermissionRepository.findByRoleId(roleId);
        List<PermissionMasterEntity> permissions = rolePermissions.stream()
                .map(RolePermissionEntity::getPermission)
                .collect(Collectors.toList());
        return ResponseEntity.ok(permissions);
    }
}
