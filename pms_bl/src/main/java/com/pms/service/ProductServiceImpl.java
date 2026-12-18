package com.pms.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.pms.MapStructMapper.ProductMapper;
import com.pms.dto.ProductMasterDTO;
import com.pms.entity.ProductMasterEntity;
import com.pms.repository.ProductMasterRepository;
import com.pms.utility.ProductStatus;

@Service
public class ProductServiceImpl implements ProductService {

	@Autowired
    private  ProductMasterRepository productRepository;


	@Autowired
	private ProductMapper productMapper;
	
    @Override
    public ProductMasterDTO saveProduct(ProductMasterDTO product) {
        return productMapper.toDto(productRepository.save(productMapper.toEntity(product)));
    }

    @Override
    public ProductMasterDTO updateProduct(Long id, ProductMasterDTO product) {
    	ProductMasterEntity existing = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        existing.setProductCode(product.getProductCode());
        existing.setProductName(product.getProductName());
        existing.setCategory(product.getCategory());
        existing.setUnitOfMeasure(product.getUnitOfMeasure());
        existing.setUnitPrice(product.getUnitPrice());
        existing.setTaxRate(product.getTaxRate());
        existing.setReorderLevel(product.getReorderLevel());
        existing.setCurrentStock(product.getCurrentStock());
        existing.setOpeningStock(product.getOpeningStock());
        

        return productMapper.toDto(productRepository.save(existing));
    }

    @Override
    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }

	@Override
	public ProductMasterDTO getProductById(Long id) {
		// TODO Auto-generated method stub
		//return productMapper.toDto(productRepository.findById(id));
		return productRepository.findById(id)
	            .map(productMapper::toDto)   // map Optional<ProductEntity> → ProductDTO
	            .orElse(null);               // return null if not found
	}

	@Override
	public List<ProductMasterDTO> getAllProducts(long tenantId,long branchId,ProductStatus status) {
		// TODO Auto-generated method stub
		return  productMapper.toDtoList(productRepository.findByTenantIdAndBranchIdAndStatus(tenantId , branchId , status));
	}
	
}

