package com.pms.service;

import com.pms.dto.CashRegisterDTO;
import com.pms.entity.CashRegisterEntity;
import com.pms.repository.CashRegisterRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class CashRegisterServiceImpl implements CashRegisterService {

    @Autowired
    private CashRegisterRepository cashRegisterRepository;

    @Override
    @Transactional
    public CashRegisterDTO openRegister(CashRegisterDTO registerDTO) {
        CashRegisterEntity entity = new CashRegisterEntity();
        entity.setTenantId(registerDTO.getTenantId());
        entity.setBranchId(registerDTO.getBranchId());
        entity.setStaffId(registerDTO.getStaffId());
        entity.setRegisterDate(registerDTO.getRegisterDate());
        entity.setOpeningBalance(registerDTO.getOpeningBalance());
        entity.setStatus(CashRegisterEntity.RegisterStatus.OPEN);
        entity.setCreatedAt(LocalDateTime.now());
        entity.setUpdatedAt(LocalDateTime.now());
        
        CashRegisterEntity saved = cashRegisterRepository.save(entity);
        return toDTO(saved);
    }

    @Override
    @Transactional
    public CashRegisterDTO updateRegister(Long id, CashRegisterDTO registerDTO) {
        CashRegisterEntity entity = cashRegisterRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Cash Register not found"));
        
        entity.setCashSales(registerDTO.getCashSales());
        entity.setCardSales(registerDTO.getCardSales());
        entity.setUpiSales(registerDTO.getUpiSales());
        entity.setCreditSales(registerDTO.getCreditSales());
        entity.setExpenses(registerDTO.getExpenses());
        entity.setVariance(registerDTO.getVariance());
        entity.setRemarks(registerDTO.getRemarks());
        entity.setUpdatedAt(LocalDateTime.now());
        
        CashRegisterEntity saved = cashRegisterRepository.save(entity);
        return toDTO(saved);
    }

    @Override
    @Transactional
    public CashRegisterDTO closeRegister(Long id, CashRegisterDTO registerDTO) {
        CashRegisterEntity entity = cashRegisterRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Cash Register not found"));
        
        entity.setCashSales(registerDTO.getCashSales());
        entity.setCardSales(registerDTO.getCardSales());
        entity.setUpiSales(registerDTO.getUpiSales());
        entity.setCreditSales(registerDTO.getCreditSales());
        entity.setExpenses(registerDTO.getExpenses());
        entity.setVariance(registerDTO.getVariance());
        entity.setRemarks(registerDTO.getRemarks());
        entity.setStatus(CashRegisterEntity.RegisterStatus.CLOSED);
        entity.setUpdatedAt(LocalDateTime.now());
        
        CashRegisterEntity saved = cashRegisterRepository.save(entity);
        return toDTO(saved);
    }

    @Override
    public CashRegisterDTO getById(Long id) {
        CashRegisterEntity entity = cashRegisterRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Cash Register not found"));
        return toDTO(entity);
    }

    @Override
    public List<CashRegisterDTO> getByBranch(Long branchId) {
        return cashRegisterRepository.findByBranchId(branchId)
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    public List<CashRegisterDTO> getByDateRange(Long branchId, LocalDate startDate, LocalDate endDate) {
        return cashRegisterRepository.findByBranchIdAndRegisterDateBetween(branchId, startDate, endDate)
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    public CashRegisterDTO getTodayRegister(Long branchId, Long staffId) {
        return cashRegisterRepository.findByBranchIdAndStaffIdAndRegisterDate(
            branchId, staffId, LocalDate.now())
            .map(this::toDTO)
            .orElse(null);
    }

    @Override
    public List<CashRegisterDTO> getAll() {
        return cashRegisterRepository.findAll()
            .stream()
            .map(this::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public void deleteRegister(Long id) {
        cashRegisterRepository.deleteById(id);
    }

    private CashRegisterDTO toDTO(CashRegisterEntity entity) {
        CashRegisterDTO dto = new CashRegisterDTO();
        dto.setId(entity.getId());
        dto.setTenantId(entity.getTenantId());
        dto.setBranchId(entity.getBranchId());
        dto.setStaffId(entity.getStaffId());
        dto.setRegisterDate(entity.getRegisterDate());
        dto.setOpeningBalance(entity.getOpeningBalance());
        dto.setCashSales(entity.getCashSales());
        dto.setCardSales(entity.getCardSales());
        dto.setUpiSales(entity.getUpiSales());
        dto.setCreditSales(entity.getCreditSales());
        dto.setExpenses(entity.getExpenses());
        dto.setVariance(entity.getVariance());
        dto.setRemarks(entity.getRemarks());
        dto.setStatus(entity.getStatus().toString());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        
        BigDecimal totalSales = entity.getCashSales()
            .add(entity.getCardSales())
            .add(entity.getUpiSales());
        dto.setTotalSales(totalSales);
        
        BigDecimal closingBalance = entity.getOpeningBalance()
            .add(entity.getCashSales())
            .subtract(entity.getExpenses());
        dto.setClosingBalance(closingBalance);
        
        return dto;
    }
}
