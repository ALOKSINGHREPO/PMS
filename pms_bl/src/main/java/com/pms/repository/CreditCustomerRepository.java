package com.pms.repository;

import com.pms.entity.CreditCustomerEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CreditCustomerRepository extends JpaRepository<CreditCustomerEntity, Long> {
    
    List<CreditCustomerEntity> findByBranchId(Long branchId);
    
    List<CreditCustomerEntity> findByTenantId(Long tenantId);
    
    Optional<CreditCustomerEntity> findByCustomerCode(String customerCode);
    
    List<CreditCustomerEntity> findByStatus(CreditCustomerEntity.CustomerStatus status);
    
    List<CreditCustomerEntity> findByCustomerNameContaining(String customerName);
}
