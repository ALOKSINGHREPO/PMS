package com.pms.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pms.dto.BranchDetailsDTO;
import com.pms.entity.BranchDetailsEntity;
import com.pms.entity.TenantDetailsEntity;
import com.pms.repository.BranchRepository;
import com.pms.repository.TenantRepository;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class BranchServiceImpl implements BranchService {

	@Autowired
    private  BranchRepository branchRepository;
    
	@Autowired
	private TenantRepository tenantRepository;
	
    @Override
    public List<BranchDetailsDTO> getAllBranches() {
        return branchRepository.findAll()
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public List<BranchDetailsDTO> getBranchesByTenant(Long tenantId) {
        return branchRepository.findByTenantId(tenantId)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Override
    public BranchDetailsDTO getBranchById(Long id) {
        BranchDetailsEntity entity = branchRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Branch not found"));
        return toDto(entity);
    }

    @Override
    public BranchDetailsDTO createBranch(BranchDetailsDTO dto) {
        TenantDetailsEntity tenant = tenantRepository.findById(dto.getTenantId())
                .orElseThrow(() -> new RuntimeException("Tenant not found"));

        BranchDetailsEntity entity = toEntity(dto);
        entity.setTenantId(tenant.getId());
        return toDto(branchRepository.save(entity));
    }

    @Override
    public BranchDetailsDTO updateBranch(Long id, BranchDetailsDTO dto) {
        BranchDetailsEntity existing = branchRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Branch not found"));

        TenantDetailsEntity tenant = tenantRepository.findById(dto.getTenantId())
                .orElseThrow(() -> new RuntimeException("Tenant not found"));

        existing.setTenantId(tenant.getId());
        existing.setBranchName(dto.getBranchName());
        existing.setBranchCode(dto.getBranchCode());
        existing.setAddressLine1(dto.getAddressLine1());
        existing.setAddressLine2(dto.getAddressLine2());
        existing.setCity(dto.getCity());
        existing.setState(dto.getState());
        existing.setPincode(dto.getPincode());
        existing.setCountry(dto.getCountry());
        existing.setBranchManager(dto.getBranchManager());
        existing.setContactEmail(dto.getContactEmail());
        existing.setContactPhone(dto.getContactPhone());
        existing.setNumberOfPumps(dto.getNumberOfPumps());
        existing.setNumberOfNozzles(dto.getNumberOfNozzles());
        existing.setNumberOfTanks(dto.getNumberOfTanks());
        existing.setOpeningHours(dto.getOpeningHours());
        existing.setTimezone(dto.getTimezone());
        existing.setCurrencyCode(dto.getCurrencyCode());
        existing.setEnableDiscounts(dto.getEnableDiscounts());
        existing.setLogoUrl(dto.getLogoUrl());

        return toDto(branchRepository.save(existing));
    }

    @Override
    public void deleteBranch(Long id) {
        branchRepository.deleteById(id); // Hard delete (soft delete possible if you add isActive)
    }

    private BranchDetailsDTO toDto(BranchDetailsEntity entity) {
        BranchDetailsDTO dto = new BranchDetailsDTO();
        dto.setId(entity.getId());
        dto.setTenantId(entity.getTenantId());
        dto.setTenantName(entity.getTenant() == null ? null
                : entity.getTenant().getDisplayName() != null
                    ? entity.getTenant().getDisplayName()
                    : entity.getTenant().getName());
        dto.setBranchName(entity.getBranchName());
        dto.setBranchCode(entity.getBranchCode());
        dto.setAddressLine1(entity.getAddressLine1());
        dto.setAddressLine2(entity.getAddressLine2());
        dto.setCity(entity.getCity());
        dto.setState(entity.getState());
        dto.setPincode(entity.getPincode());
        dto.setCountry(entity.getCountry());
        dto.setBranchManager(entity.getBranchManager());
        dto.setContactEmail(entity.getContactEmail());
        dto.setContactPhone(entity.getContactPhone());
        dto.setNumberOfPumps(entity.getNumberOfPumps());
        dto.setNumberOfNozzles(entity.getNumberOfNozzles());
        dto.setNumberOfTanks(entity.getNumberOfTanks());
        dto.setOpeningHours(entity.getOpeningHours());
        dto.setTimezone(entity.getTimezone());
        dto.setCurrencyCode(entity.getCurrencyCode());
        dto.setEnableDiscounts(entity.getEnableDiscounts());
        dto.setLogoUrl(entity.getLogoUrl());
        return dto;
    }

    private BranchDetailsEntity toEntity(BranchDetailsDTO dto) {
        BranchDetailsEntity entity = new BranchDetailsEntity();
        entity.setTenantId(dto.getTenantId());
        entity.setBranchName(dto.getBranchName());
        entity.setBranchCode(dto.getBranchCode());
        entity.setAddressLine1(dto.getAddressLine1());
        entity.setAddressLine2(dto.getAddressLine2());
        entity.setCity(dto.getCity());
        entity.setState(dto.getState());
        entity.setPincode(dto.getPincode());
        entity.setCountry(dto.getCountry());
        entity.setBranchManager(dto.getBranchManager());
        entity.setContactEmail(dto.getContactEmail());
        entity.setContactPhone(dto.getContactPhone());
        entity.setNumberOfPumps(dto.getNumberOfPumps());
        entity.setNumberOfNozzles(dto.getNumberOfNozzles());
        entity.setNumberOfTanks(dto.getNumberOfTanks());
        entity.setOpeningHours(dto.getOpeningHours());
        entity.setTimezone(dto.getTimezone());
        entity.setCurrencyCode(dto.getCurrencyCode());
        entity.setEnableDiscounts(dto.getEnableDiscounts());
        entity.setLogoUrl(dto.getLogoUrl());
        return entity;
    }
}
