package com.pms.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.pms.MapStructMapper.FuelSaleMapper;
import com.pms.dto.FuelSaleDTO;
import com.pms.entity.FuelDispenserEntity;
import com.pms.entity.FuelSaleEntity;
import com.pms.entity.FuelTankEntity;
import com.pms.interceptor.TenantInterceptor;
import com.pms.repository.FuelDispenserRepository;
import com.pms.repository.FuelSaleRepository;
import com.pms.repository.FuelTankRepository;

@Service
public class FuelSaleServiceImpl implements FuelSaleService {

    @Autowired
    private FuelSaleRepository fuelSaleRepository;

    @Autowired
    private FuelTankRepository fuelTankRepository;

    @Autowired
    private FuelDispenserRepository dispenserRepository;

    @Autowired
    private FuelSaleMapper fuelSaleMapper;

    @Transactional
    public FuelSaleDTO recordSale(FuelSaleDTO saleDTO) {
        // Get tenant context
        TenantInterceptor.TenantContext tenantContext = TenantInterceptor.getTenantContext();
        if (tenantContext == null) {
            throw new RuntimeException("Tenant context not found");
        }

        // Map DTO to Entity
        FuelSaleEntity sale = fuelSaleMapper.toEntity(saleDTO);
        
        // Note: Tenant and branch relationships should be set through proper entity mapping
        // For now, we'll rely on the interceptor to filter by tenant context
        // In a full implementation, you would fetch and set the actual tenant and branch entities

        // Fetch Dispenser and Tank
        FuelDispenserEntity dispenser = dispenserRepository.findById(saleDTO.getDispenserId())
                .orElseThrow(() -> new RuntimeException("Dispenser not found"));

        FuelTankEntity tank = fuelTankRepository.findById(dispenser.getTank_id())
                .orElseThrow(() -> new RuntimeException("Tank not found"));

        // Set opening stock
        sale.setOpeningStock(tank.getCurrentLevel());

        // Calculate closing stock
        BigDecimal closingStock =  tank.getCurrentLevel().subtract(sale.getQuantity());  
        if ( closingStock.compareTo(new BigDecimal("0"))  < 0) {
            throw new RuntimeException("Not enough fuel in tank!");
        }
        sale.setClosingStock(closingStock);

        // Update tank level
        tank.setCurrentLevel(closingStock);
        fuelTankRepository.save(tank);

        // Save sale
        FuelSaleEntity savedSale = fuelSaleRepository.save(sale);

        // Return DTO
        return fuelSaleMapper.toDto(savedSale);
    }

    public List<FuelSaleDTO> getSalesByBranch(Long branchId) {
        List<FuelSaleEntity> sales = fuelSaleRepository.findByBranchId(branchId);
        return fuelSaleMapper.toDtoList(sales);
    }

	@Override
	public List<FuelSaleDTO> getSalesByStaff(Long staffId) {
		// TODO Auto-generated method stub
		return null;
	}

	@Override
	public List<FuelSaleDTO> getSalesByDispenser(Long dispenserId) {
		// TODO Auto-generated method stub
		return null;
	}

	@Override
	public List<FuelSaleDTO> getSalesByDateRange(Long branchId, LocalDateTime fromDate, LocalDateTime toDate) {
		// TODO Auto-generated method stub
		return null;
	}

	@Override
	public List<FuelSaleDTO> getSalesByTenant(Long tenantId) {
		return fuelSaleMapper.toDtoList(fuelSaleRepository.findByTenantId(tenantId));
	}
}
