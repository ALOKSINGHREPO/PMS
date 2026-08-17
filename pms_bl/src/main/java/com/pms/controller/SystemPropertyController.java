package com.pms.controller;

import com.pms.entity.SystemPropertyEntity;
import com.pms.service.SystemPropertyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@Tag(name = "System Properties", description = "System configuration management")
@RequestMapping("/api/system-properties")
@CrossOrigin(origins = "*")
public class SystemPropertyController {

    @Autowired
    private SystemPropertyService systemPropertyService;

    @Operation(summary = "Get all system properties")
    @GetMapping
    public ResponseEntity<List<SystemPropertyEntity>> getAllProperties() {
        List<SystemPropertyEntity> properties = systemPropertyService.getAllProperties();
        return ResponseEntity.ok(properties);
    }

    @Operation(summary = "Get system property by key")
    @GetMapping("/{key}")
    public ResponseEntity<SystemPropertyEntity> getProperty(@PathVariable String key) {
        Optional<SystemPropertyEntity> property = systemPropertyService.getProperty(key);
        return property.map(ResponseEntity::ok)
                      .orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Get properties by category")
    @GetMapping("/category/{category}")
    public ResponseEntity<List<SystemPropertyEntity>> getPropertiesByCategory(@PathVariable String category) {
        List<SystemPropertyEntity> properties = systemPropertyService.getPropertiesByCategory(category);
        return ResponseEntity.ok(properties);
    }

    @Operation(summary = "Get all properties as key-value map")
    @GetMapping("/map")
    public ResponseEntity<Map<String, String>> getAllPropertiesAsMap() {
        Map<String, String> properties = systemPropertyService.getAllPropertiesAsMap();
        return ResponseEntity.ok(properties);
    }

    @Operation(summary = "Get properties by category as key-value map")
    @GetMapping("/category/{category}/map")
    public ResponseEntity<Map<String, String>> getPropertiesByCategoryAsMap(@PathVariable String category) {
        Map<String, String> properties = systemPropertyService.getPropertiesByCategoryAsMap(category);
        return ResponseEntity.ok(properties);
    }

    @Operation(summary = "Get security properties for frontend")
    @GetMapping("/security")
    public ResponseEntity<Map<String, Object>> getSecurityProperties() {
        Map<String, Object> securityProps = new java.util.HashMap<>();
        securityProps.put("autoLockMinutes", systemPropertyService.getIntValue("security.auto_lock_minutes", 15));
        securityProps.put("failedAttemptsLimit", systemPropertyService.getIntValue("security.failed_attempts_limit", 3));
        securityProps.put("passwordMinLength", systemPropertyService.getIntValue("security.password_min_length", 6));
        securityProps.put("sessionTimeoutHours", systemPropertyService.getIntValue("security.session_timeout_hours", 8));
        return ResponseEntity.ok(securityProps);
    }

    @Operation(summary = "Get UI properties for frontend")
    @GetMapping("/ui")
    public ResponseEntity<Map<String, Object>> getUIProperties() {
        Map<String, Object> uiProps = new java.util.HashMap<>();
        uiProps.put("itemsPerPage", systemPropertyService.getIntValue("ui.items_per_page", 25));
        uiProps.put("theme", systemPropertyService.getStringValue("ui.theme", "light"));
        uiProps.put("language", systemPropertyService.getStringValue("ui.language", "en"));
        uiProps.put("dateFormat", systemPropertyService.getStringValue("ui.date_format", "dd/MM/yyyy"));
        return ResponseEntity.ok(uiProps);
    }

    @Operation(summary = "Get application properties for frontend")
    @GetMapping("/app")
    public ResponseEntity<Map<String, Object>> getAppProperties() {
        Map<String, Object> appProps = new java.util.HashMap<>();
        appProps.put("name", systemPropertyService.getStringValue("app.name", "Petrol Pump Management System"));
        appProps.put("version", systemPropertyService.getStringValue("app.version", "1.0.0"));
        appProps.put("companyName", systemPropertyService.getStringValue("app.company_name", "Your Company Name"));
        appProps.put("defaultCurrency", systemPropertyService.getStringValue("app.default_currency", "INR"));
        return ResponseEntity.ok(appProps);
    }

    @Operation(summary = "Create new system property")
    @PostMapping
    public ResponseEntity<SystemPropertyEntity> createProperty(@RequestBody SystemPropertyEntity property) {
        SystemPropertyEntity createdProperty = systemPropertyService.createProperty(property);
        return ResponseEntity.ok(createdProperty);
    }

    @Operation(summary = "Update system property")
    @PutMapping("/{id}")
    public ResponseEntity<SystemPropertyEntity> updateProperty(@PathVariable Long id, @RequestBody SystemPropertyEntity property) {
        try {
            SystemPropertyEntity updatedProperty = systemPropertyService.updateProperty(id, property);
            return ResponseEntity.ok(updatedProperty);
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @Operation(summary = "Update multiple properties")
    @PutMapping("/bulk")
    public ResponseEntity<Map<String, String>> updateProperties(@RequestBody Map<String, String> properties) {
        systemPropertyService.updateProperties(properties);
        return ResponseEntity.ok(properties);
    }

    @Operation(summary = "Delete system property")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProperty(@PathVariable Long id) {
        systemPropertyService.deleteProperty(id);
        return ResponseEntity.ok().build();
    }

    @Operation(summary = "Validate property value")
    @PostMapping("/validate")
    public ResponseEntity<Boolean> validateProperty(@RequestParam String key, @RequestParam String value, @RequestParam SystemPropertyEntity.PropertyType type) {
        boolean isValid = systemPropertyService.validatePropertyType(key, value, type);
        return ResponseEntity.ok(isValid);
    }
}
