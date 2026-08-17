package com.pms.service;

import com.pms.dto.CreditCustomerDTO;
import com.pms.entity.CreditCustomerEntity;
import com.pms.repository.CreditCustomerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CreditCustomerServiceImpl implements CreditCustomerService {

    @Autowired
    private CreditCustomerRepository creditCustomerRepository;

    @Override
    @Transactional
    public CreditCustomerDTO createCustomer(CreditCustomerDTO customerDTO) {
        CreditCustomerEntity entity = new CreditCustomerEntity();
        entity.setTenantId(customerDTO.getTenantId());
        entity.setBranchId(customerDTO.getBranchId());
        entity.setCustomerCode(customerDTO.getCustomerCode());
        entity.setCustomerName(customerDTO.getCustomerName());
        entity.setCompanyName(customerDTO.getCompanyName());
        entity.setPhone(customerDTO.getPhone());
        entity.setEmail(customerDTO.getEmail());
        entity.setAddress(customerDTO.getAddress());
        entity.setCreditLimit(customerDTO.getCreditLimit());
        entity.setOutstandingBalance(BigDecimal.ZERO);
        entity.setStatus(CreditCustomerEntity.CustomerStatus.ACTIVE);
        entity.setCreatedAt(LocalDateTime.now());
        entity.setUpdatedAt(LocalDateTime.now());
        
        CreditCustomerEntity saved = creditCustomerRepository.save(entity);
        return toDTO(saved);
    }

    @Override
    @Transactional
    public CreditCustomerDTO updateCustomer(Long id, CreditCustomerDTO customerDTO) {
        CreditCustomerEntity entity = creditCustomerRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Credit Customer not found"));
        
        entity.setCustomerName(customerDTO.getCustomerName());
        entity.setCompanyName(customerDTO.getCompanyName());
        entity.setPhone(customerDTO.getPhone());
        entity.setEmail(customerDTO.getEmail());
        entity.setAddress(customerDTO.getAddress());
        entity.setCreditLimit(customerDTO.getCreditLimit());
        entity.setUpdatedAt(LocalDateTime.now());
        
        CreditCustomerEntity saved = creditCustomerRepository.save(entity);
        return toDTO(saved);
    }

    @Override
    public CreditCustomerDTO getById(Long id) {
        CreditCustomerEntity entity = creditCustomerRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Credit Customer not found"));
        return toDTO(entity);
    }

    @Override
    public CreditCustomerDTO getByCustomerCode(String customerCode) {
        CreditCustomerEntity entity = creditCustomerRepository.findByCustomerCode(customerCode)
            .orElseThrow(() -> new RuntimeException("Credit Customer not found"));
        return toDTO(entity);
    }

    @Override
    public List<CreditCustomerDTO> getByBranch(Long branchId) {
        return creditCustomerRepository.findByBranchId(branchId)
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    public List<CreditCustomerDTO> getAll() {
        return creditCustomerRepository.findAll()
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteCustomer(Long id) {
        creditCustomerRepository.deleteById(id);
    }

    @Override
    @Transactional
    public CreditCustomerDTO updateOutstandingBalance(Long id, BigDecimal amount) {
        CreditCustomerEntity entity = creditCustomerRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Credit Customer not found"));
        
        entity.setOutstandingBalance(entity.getOutstandingBalance().add(amount));
        entity.setUpdatedAt(LocalDateTime.now());
        
        CreditCustomerEntity saved = creditCustomerRepository.save(entity);
        return toDTO(saved);
    }

    private CreditCustomerDTO toDTO(CreditCustomerEntity entity) {
        CreditCustomerDTO dto = new CreditCustomerDTO();
        dto.setId(entity.getId());
        dto.setTenantId(entity.getTenantId());
        dto.setBranchId(entity.getBranchId());
        dto.setCustomerCode(entity.getCustomerCode());
        dto.setCustomerName(entity.getCustomerName());
        dto.setCompanyName(entity.getCompanyName());
        dto.setPhone(entity.getPhone());
        dto.setEmail(entity.getEmail());
        dto.setAddress(entity.getAddress());
        dto.setCreditLimit(entity.getCreditLimit());
        dto.setOutstandingBalance(entity.getOutstandingBalance());
        dto.setStatus(entity.getStatus().toString());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        return dto;
    }
}
