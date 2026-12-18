package com.pms.MapStructMapper;

import java.util.List;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

import com.pms.dto.ProductMasterDTO;
import com.pms.entity.ProductMasterEntity;
import com.pms.utility.ProductStatus;

@Mapper(componentModel = "spring")
public interface ProductMapper {

    ProductMapper INSTANCE = Mappers.getMapper(ProductMapper.class);

    ProductMasterEntity toEntity(ProductMasterDTO dto);

    ProductMasterDTO toDto(ProductMasterEntity entity);

    List<ProductMasterDTO> toDtoList(List<ProductMasterEntity> entities);

    List<ProductMasterEntity> toEntityList(List<ProductMasterDTO> dtos);

    // custom conversions
    default String mapStatus(ProductStatus status) {
        return status != null ? status.name() : null;
    }

    default ProductStatus mapStatus(String status) {
        return status != null ? ProductStatus.valueOf(status) : null;
    }

    // Map category enum
    default String mapCategory(com.pms.utility.ProductCategory category) {
        return category != null ? category.name() : null;
    }

    default com.pms.utility.ProductCategory mapCategory(String category) {
        return category != null ? com.pms.utility.ProductCategory.valueOf(category) : null;
    }
}
