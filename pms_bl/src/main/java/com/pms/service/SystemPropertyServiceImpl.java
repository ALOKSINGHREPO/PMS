package com.pms.service;

import com.pms.entity.SystemPropertyEntity;
import com.pms.repository.SystemPropertyRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@Transactional
public class SystemPropertyServiceImpl implements SystemPropertyService {

    @Autowired
    private SystemPropertyRepository systemPropertyRepository;

    @Override
    public SystemPropertyEntity createProperty(SystemPropertyEntity property) {
        return systemPropertyRepository.save(property);
    }

    @Override
    public SystemPropertyEntity updateProperty(Long id, SystemPropertyEntity property) {
        Optional<SystemPropertyEntity> existingProperty = systemPropertyRepository.findById(id);
        if (existingProperty.isPresent()) {
            SystemPropertyEntity updatedProperty = existingProperty.get();
            updatedProperty.setPropertyValue(property.getPropertyValue());
            updatedProperty.setDescription(property.getDescription());
            updatedProperty.setIsEditable(property.getIsEditable());
            return systemPropertyRepository.save(updatedProperty);
        }
        throw new RuntimeException("Property not found with id: " + id);
    }

    @Override
    public void deleteProperty(Long id) {
        systemPropertyRepository.deleteById(id);
    }

    @Override
    public Optional<SystemPropertyEntity> getProperty(String key) {
        return systemPropertyRepository.findByPropertyKey(key);
    }

    @Override
    public List<SystemPropertyEntity> getAllProperties() {
        return systemPropertyRepository.findAll();
    }

    @Override
    public List<SystemPropertyEntity> getPropertiesByCategory(String category) {
        return systemPropertyRepository.findByCategory(category);
    }

    @Override
    public String getStringValue(String key) {
        return getStringValue(key, null);
    }

    @Override
    public String getStringValue(String key, String defaultValue) {
        Optional<String> value = systemPropertyRepository.findPropertyValueByKeyWithDefault(key, defaultValue);
        return value.orElse(defaultValue);
    }

    @Override
    public Integer getIntValue(String key) {
        return getIntValue(key, null);
    }

    @Override
    public Integer getIntValue(String key, Integer defaultValue) {
        String stringValue = getStringValue(key, defaultValue != null ? defaultValue.toString() : null);
        try {
            return stringValue != null ? Integer.parseInt(stringValue) : defaultValue;
        } catch (NumberFormatException e) {
            return defaultValue;
        }
    }

    @Override
    public Long getLongValue(String key) {
        return getLongValue(key, null);
    }

    @Override
    public Long getLongValue(String key, Long defaultValue) {
        String stringValue = getStringValue(key, defaultValue != null ? defaultValue.toString() : null);
        try {
            return stringValue != null ? Long.parseLong(stringValue) : defaultValue;
        } catch (NumberFormatException e) {
            return defaultValue;
        }
    }

    @Override
    public Boolean getBooleanValue(String key) {
        return getBooleanValue(key, false);
    }

    @Override
    public Boolean getBooleanValue(String key, Boolean defaultValue) {
        String stringValue = getStringValue(key, defaultValue != null ? defaultValue.toString() : null);
        return stringValue != null ? Boolean.parseBoolean(stringValue) : defaultValue;
    }

    @Override
    public Double getDoubleValue(String key) {
        return getDoubleValue(key, null);
    }

    @Override
    public Double getDoubleValue(String key, Double defaultValue) {
        String stringValue = getStringValue(key, defaultValue != null ? defaultValue.toString() : null);
        try {
            return stringValue != null ? Double.parseDouble(stringValue) : defaultValue;
        } catch (NumberFormatException e) {
            return defaultValue;
        }
    }

    @Override
    public Map<String, String> getAllPropertiesAsMap() {
        Map<String, String> properties = new HashMap<>();
        List<Object[]> keyValuePairs = systemPropertyRepository.findAllKeyValuePairs();
        for (Object[] pair : keyValuePairs) {
            properties.put((String) pair[0], (String) pair[1]);
        }
        return properties;
    }

    @Override
    public Map<String, String> getPropertiesByCategoryAsMap(String category) {
        Map<String, String> properties = new HashMap<>();
        List<SystemPropertyEntity> categoryProperties = systemPropertyRepository.findByCategory(category);
        for (SystemPropertyEntity property : categoryProperties) {
            properties.put(property.getPropertyKey(), property.getPropertyValue());
        }
        return properties;
    }

    @Override
    public void updateProperties(Map<String, String> properties) {
        for (Map.Entry<String, String> entry : properties.entrySet()) {
            Optional<SystemPropertyEntity> existingProperty = systemPropertyRepository.findByPropertyKey(entry.getKey());
            if (existingProperty.isPresent()) {
                SystemPropertyEntity property = existingProperty.get();
                if (property.getIsEditable()) {
                    property.setPropertyValue(entry.getValue());
                    systemPropertyRepository.save(property);
                }
            }
        }
    }

    @Override
    public boolean validatePropertyType(String key, String value, SystemPropertyEntity.PropertyType type) {
        try {
            switch (type) {
                case STRING:
                    return true; // Any string is valid
                case NUMBER:
                    Double.parseDouble(value);
                    return true;
                case BOOLEAN:
                    Boolean.parseBoolean(value);
                    return true;
                case JSON:
                    // Basic JSON validation - could be enhanced with proper JSON parser
                    return value.trim().startsWith("{") && value.trim().endsWith("}") ||
                           value.trim().startsWith("[") && value.trim().endsWith("]");
                default:
                    return false;
            }
        } catch (Exception e) {
            return false;
        }
    }
}
