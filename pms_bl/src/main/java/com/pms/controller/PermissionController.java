package com.pms.controller;

import com.pms.entity.PermissionMasterEntity;
import com.pms.repository.PermissionMasterRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@Tag(name = "Permission Management", description = "Permission CRUD operations")
@RequestMapping("/api/permissions")
@CrossOrigin(origins = "*")
public class PermissionController {

    @Autowired
    private PermissionMasterRepository permissionRepository;

    @Operation(summary = "Get all active permissions")
    @GetMapping
    public ResponseEntity<List<PermissionMasterEntity>> getAllPermissions() {
        List<PermissionMasterEntity> permissions = permissionRepository.findByIsActiveTrue();
        return ResponseEntity.ok(permissions);
    }

    @Operation(summary = "Get permission by ID")
    @GetMapping("/{id}")
    public ResponseEntity<PermissionMasterEntity> getPermissionById(@PathVariable Long id) {
        PermissionMasterEntity permission = permissionRepository.findById(id).orElse(null);
        if (permission == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(permission);
    }

    @Operation(summary = "Create permission")
    @PostMapping
    public ResponseEntity<?> createPermission(@RequestBody PermissionMasterEntity permission) {
        if (permissionRepository.existsByName(permission.getName())) {
            return ResponseEntity.badRequest().body("{\"message\":\"Permission name already exists\"}");
        }
        permission.setCreatedAt(LocalDateTime.now());
        permission.setUpdatedAt(LocalDateTime.now());
        PermissionMasterEntity savedPermission = permissionRepository.save(permission);
        return ResponseEntity.ok(savedPermission);
    }

    @Operation(summary = "Update permission")
    @PutMapping("/{id}")
    public ResponseEntity<?> updatePermission(@PathVariable Long id, @RequestBody PermissionMasterEntity permission) {
        PermissionMasterEntity existingPermission = permissionRepository.findById(id).orElse(null);
        if (existingPermission == null) {
            return ResponseEntity.notFound().build();
        }

        if (!existingPermission.getName().equals(permission.getName()) && permissionRepository.existsByName(permission.getName())) {
            return ResponseEntity.badRequest().body("{\"message\":\"Permission name already exists\"}");
        }

        permission.setId(id);
        permission.setCreatedAt(existingPermission.getCreatedAt());
        permission.setUpdatedAt(LocalDateTime.now());
        PermissionMasterEntity updatedPermission = permissionRepository.save(permission);
        return ResponseEntity.ok(updatedPermission);
    }

    @Operation(summary = "Delete permission")
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deletePermission(@PathVariable Long id) {
        PermissionMasterEntity permission = permissionRepository.findById(id).orElse(null);
        if (permission == null) {
            return ResponseEntity.notFound().build();
        }
        permissionRepository.deleteById(id);
        return ResponseEntity.ok().body("{\"message\":\"Permission deleted successfully\"}");
    }
}
