package com.pms.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.pms.entity.TenantDetailsEntity;

import java.util.List;

@Repository
public interface TenantRepository extends JpaRepository<TenantDetailsEntity, Long> {

    // ✅ get all active tenants
    List<TenantDetailsEntity> findByIsActiveTrue();

    // ✅ get all inactive tenants
    List<TenantDetailsEntity> findByIsActiveFalse();

    // ✅ search by name (
}
