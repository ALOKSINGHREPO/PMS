package com.pms.service;

import com.pms.dto.ProductCreateRequestDTO;
import com.pms.dto.ProductMasterDTO;
import com.pms.entity.ProductMasterEntity;
import com.pms.utility.ProductStatus;

import java.util.List;

public interface ProductService {
	ProductMasterDTO saveProduct(ProductMasterDTO product);
	ProductMasterDTO updateProduct(Long id, ProductMasterDTO product);
    void deleteProduct(Long id);
    ProductMasterDTO getProductById(Long id);
    List<ProductMasterDTO> getAllProducts(long tenantId,long branchId,ProductStatus status);
}


