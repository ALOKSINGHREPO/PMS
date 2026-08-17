package com.pms.repository;

import com.pms.entity.SystemPropertyEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SystemPropertyRepository extends JpaRepository<SystemPropertyEntity, Long> {

    // Find property by key
    Optional<SystemPropertyEntity> findByPropertyKey(String propertyKey);

    // Find all properties by category
    List<SystemPropertyEntity> findByCategory(String category);

    // Find all editable properties
    List<SystemPropertyEntity> findByIsEditableTrue();

    // Find all editable properties by category
    List<SystemPropertyEntity> findByCategoryAndIsEditableTrue(String category);

    // Check if property exists
    boolean existsByPropertyKey(String propertyKey);

    // Get property value as string
    @Query("SELECT sp.propertyValue FROM SystemPropertyEntity sp WHERE sp.propertyKey = :key")
    Optional<String> findPropertyValueByKey(@Param("key") String key);

    // Get property value as string with default
    @Query("SELECT COALESCE(sp.propertyValue, :defaultValue) FROM SystemPropertyEntity sp WHERE sp.propertyKey = :key")
    Optional<String> findPropertyValueByKeyWithDefault(@Param("key") String key, @Param("defaultValue") String defaultValue);

    // Get all properties as key-value pairs
    @Query("SELECT sp.propertyKey, sp.propertyValue FROM SystemPropertyEntity sp")
    List<Object[]> findAllKeyValuePairs();

    // Get properties by multiple keys
    @Query("SELECT sp FROM SystemPropertyEntity sp WHERE sp.propertyKey IN :keys")
    List<SystemPropertyEntity> findByPropertyKeyIn(@Param("keys") List<String> keys);

    // Count properties by category
    @Query("SELECT COUNT(sp) FROM SystemPropertyEntity sp WHERE sp.category = :category")
    long countByCategory(@Param("category") String category);
}
