package com.pms.repository;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.pms.entity.ProductMasterEntity;
import com.pms.utility.ProductStatus;

@Repository
public interface ProductMasterRepository extends JpaRepository<ProductMasterEntity, Long> {
	List<ProductMasterEntity> findByTenantIdAndBranchIdAndProductCode(Long tenantId, Long branchId, String productCode);
	ProductMasterEntity findByTenantIdAndBranchIdAndProductId(Long tenantId, Long branchId, Long productId);
	

	List<ProductMasterEntity> findByTenantIdAndBranchId(Long tenantId, Long branchId);

	List<ProductMasterEntity> findByTenantIdAndBranchIdAndStatus(Long tenantId, Long branchId, ProductStatus status);
}
