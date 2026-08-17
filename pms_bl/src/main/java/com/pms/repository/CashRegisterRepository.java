package com.pms.repository;

import com.pms.entity.CashRegisterEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface CashRegisterRepository extends JpaRepository<CashRegisterEntity, Long> {
    
    List<CashRegisterEntity> findByBranchId(Long branchId);
    
    List<CashRegisterEntity> findByStaffId(Long staffId);
    
    List<CashRegisterEntity> findByBranchIdAndRegisterDateBetween(
        Long branchId, LocalDate startDate, LocalDate endDate);
    
    Optional<CashRegisterEntity> findByBranchIdAndStaffIdAndRegisterDate(
        Long branchId, Long staffId, LocalDate registerDate);
    
    List<CashRegisterEntity> findByStatus(CashRegisterEntity.RegisterStatus status);
    
    List<CashRegisterEntity> findByTenantId(Long tenantId);
}
