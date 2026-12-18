package com.pms.repository;

import com.pms.entity.ProductSaleEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ProductSaleRepository extends JpaRepository<ProductSaleEntity, Long> {
	
	List<ProductSaleEntity> findByTenantIdAndBranchId(Long tenantId, Long branchId);

	List<ProductSaleEntity> findByTenantIdAndBranchIdAndSaleTimeBetween(Long tenantId, Long branchId,
			LocalDateTime start, LocalDateTime end);
}
