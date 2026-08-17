package com.pms.service;

import com.pms.entity.SystemPropertyEntity;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface SystemPropertyService {

    // Basic CRUD operations
    SystemPropertyEntity createProperty(SystemPropertyEntity property);
    SystemPropertyEntity updateProperty(Long id, SystemPropertyEntity property);
    void deleteProperty(Long id);
    Optional<SystemPropertyEntity> getProperty(String key);
    List<SystemPropertyEntity> getAllProperties();
    List<SystemPropertyEntity> getPropertiesByCategory(String category);

    // Value retrieval methods
    String getStringValue(String key);
    String getStringValue(String key, String defaultValue);
    Integer getIntValue(String key);
    Integer getIntValue(String key, Integer defaultValue);
    Long getLongValue(String key);
    Long getLongValue(String key, Long defaultValue);
    Boolean getBooleanValue(String key);
    Boolean getBooleanValue(String key, Boolean defaultValue);
    Double getDoubleValue(String key);
    Double getDoubleValue(String key, Double defaultValue);

    // Bulk operations
    Map<String, String> getAllPropertiesAsMap();
    Map<String, String> getPropertiesByCategoryAsMap(String category);
    void updateProperties(Map<String, String> properties);

    // Validation
    boolean validatePropertyType(String key, String value, SystemPropertyEntity.PropertyType type);
}
