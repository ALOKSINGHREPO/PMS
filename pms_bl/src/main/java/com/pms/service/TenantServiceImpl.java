package com.pms.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pms.dto.TenantDetailsDTO;
import com.pms.entity.TenantDetailsEntity;
import com.pms.repository.TenantRepository;

import lombok.RequiredArgsConstructor;

@Service
public class TenantServiceImpl implements TenantService {

	@Autowired
	private  TenantRepository tenantRepository;

	@Override
	public TenantDetailsDTO createTenant(TenantDetailsDTO tenant) {
		return toDto(tenantRepository.save(toEntity(tenant)));
	}

	@Override
	public TenantDetailsDTO updateTenant(Long id, TenantDetailsDTO tenant) {
		TenantDetailsEntity existing = tenantRepository.findById(id)
				.orElseThrow(() -> new RuntimeException("Tenant not found"));

		existing.setName(tenant.getName());
		existing.setContactPerson(tenant.getContactPerson());
		existing.setContactEmail(tenant.getContactEmail());
		existing.setContactPhone(tenant.getContactPhone());
		existing.setAddressLine1(tenant.getAddressLine1());
		return toDto(tenantRepository.save(existing));
	}

	@Override
	public void softDeleteTenant(Long id) {
		TenantDetailsEntity tenant = tenantRepository.findById(id)
				.orElseThrow(() -> new RuntimeException("Tenant not found"));
		tenant.setIsActive(false);
		tenantRepository.save(tenant);
	}

	@Override
	public List<TenantDetailsDTO> getAllActiveTenants() {
		return tenantRepository.findByIsActiveTrue().stream()
				.map(this::toDto)
				.collect(java.util.stream.Collectors.toList());
	}

	@Override
	public TenantDetailsDTO getTenantById(Long id) {
		return toDto(tenantRepository.findById(id).orElseThrow(() -> new RuntimeException("Tenant not found")));
	}

	private TenantDetailsDTO toDto(TenantDetailsEntity entity) {
		TenantDetailsDTO dto = new TenantDetailsDTO();
		dto.setId(entity.getId());
		dto.setName(entity.getName());
		dto.setDisplayName(entity.getDisplayName());
		dto.setBusinessType(entity.getBusinessType());
		dto.setContactPerson(entity.getContactPerson());
		dto.setContactEmail(entity.getContactEmail());
		dto.setContactPhone(entity.getContactPhone());
		dto.setWebsite(entity.getWebsite());
		dto.setGstNumber(entity.getGstNumber());
		dto.setPanNumber(entity.getPanNumber());
		dto.setRegistrationNumber(entity.getRegistrationNumber());
		dto.setAddressLine1(entity.getAddressLine1());
		dto.setAddressLine2(entity.getAddressLine2());
		dto.setCity(entity.getCity());
		dto.setState(entity.getState());
		dto.setPincode(entity.getPincode());
		dto.setCountry(entity.getCountry());
		dto.setSubscriptionPlan(entity.getSubscriptionPlan());
		dto.setSubscriptionStart(entity.getSubscriptionStart());
		dto.setSubscriptionEnd(entity.getSubscriptionEnd());
		dto.setIsActive(entity.getIsActive());
		dto.setCurrencyCode(entity.getCurrencyCode());
		dto.setTimezone(entity.getTimezone());
		dto.setLogoUrl(entity.getLogoUrl());
		dto.setCreatedAt(entity.getCreatedAt() != null ? entity.getCreatedAt().toString() : null);
		return dto;
	}

	private TenantDetailsEntity toEntity(TenantDetailsDTO dto) {
		TenantDetailsEntity entity = new TenantDetailsEntity();
		entity.setName(dto.getName());
		entity.setDisplayName(dto.getDisplayName());
		entity.setBusinessType(dto.getBusinessType());
		entity.setContactPerson(dto.getContactPerson());
		entity.setContactEmail(dto.getContactEmail());
		entity.setContactPhone(dto.getContactPhone());
		entity.setWebsite(dto.getWebsite());
		entity.setGstNumber(dto.getGstNumber());
		entity.setPanNumber(dto.getPanNumber());
		entity.setRegistrationNumber(dto.getRegistrationNumber());
		entity.setAddressLine1(dto.getAddressLine1());
		entity.setAddressLine2(dto.getAddressLine2());
		entity.setCity(dto.getCity());
		entity.setState(dto.getState());
		entity.setPincode(dto.getPincode());
		entity.setCountry(dto.getCountry());
		entity.setSubscriptionPlan(dto.getSubscriptionPlan());
		entity.setSubscriptionStart(dto.getSubscriptionStart());
		entity.setSubscriptionEnd(dto.getSubscriptionEnd());
		entity.setIsActive(dto.getIsActive());
		entity.setCurrencyCode(dto.getCurrencyCode());
		entity.setTimezone(dto.getTimezone());
		entity.setLogoUrl(dto.getLogoUrl());
		if (dto.getCreatedAt() != null && !dto.getCreatedAt().isBlank()) {
			entity.setCreatedAt(java.time.LocalDate.parse(dto.getCreatedAt()));
		}
		return entity;
	}
}
