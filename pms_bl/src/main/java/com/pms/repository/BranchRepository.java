package com.pms.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.pms.entity.BranchDetailsEntity;

import java.util.List;

@Repository
public interface BranchRepository extends JpaRepository<BranchDetailsEntity, Long> {

    // 🔹 Find all branches for a tenant
    List<BranchDetailsEntity> findByTenantId(Long tenantId);

    // 🔹 Optional: Find branches by city
    List<BranchDetailsEntity> findByCity(String city);

    // 🔹 Optional: Find active branches (if you add isActive flag later)
    // List<BranchDetailsEntity> findByIsActiveTrue();

}
