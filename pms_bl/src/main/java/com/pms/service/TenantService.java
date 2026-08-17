package com.pms.service;

import java.util.List;

import com.pms.dto.TenantDetailsDTO;
import com.pms.entity.TenantDetailsEntity;

public interface TenantService {
	TenantDetailsDTO createTenant(TenantDetailsDTO tenant);
	TenantDetailsDTO updateTenant(Long id, TenantDetailsDTO tenant);
    void softDeleteTenant(Long id);
    List<TenantDetailsDTO> getAllActiveTenants();
    TenantDetailsDTO getTenantById(Long id);
}
