package com.pms.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.pms.MapStructMapper.FuelSaleMapper;
import com.pms.dto.FuelSaleDTO;
import com.pms.entity.FuelDispenserEntity;
import com.pms.entity.FuelSaleEntity;
import com.pms.entity.FuelTankEntity;
import com.pms.entity.NozzleEntity;
import com.pms.entity.DispenserTankMappingEntity;
import com.pms.interceptor.TenantInterceptor;
import com.pms.repository.FuelDispenserRepository;
import com.pms.repository.FuelSaleRepository;
import com.pms.repository.FuelTankRepository;
import com.pms.repository.NozzleRepository;
import com.pms.repository.DispenserTankMappingRepository;

@Service
public class FuelSaleServiceImpl implements FuelSaleService {

    @Autowired
    private FuelSaleRepository fuelSaleRepository;

    @Autowired
    private FuelDispenserRepository dispenserRepository;

    @Autowired
    private NozzleRepository nozzleRepository;

    @Autowired
    private DispenserTankMappingRepository dispenserTankMappingRepository;

    @Autowired
    private FuelSaleMapper fuelSaleMapper;

    @Autowired
    private FuelTankRepository fuelTankRepository;

    @Transactional
    public FuelSaleDTO recordSale(FuelSaleDTO saleDTO) {
        // Get tenant context
        TenantInterceptor.TenantContext tenantContext = TenantInterceptor.getTenantContext();
        if (tenantContext == null) {
            throw new RuntimeException("Tenant context not found");
        }

        // Map DTO to Entity
        FuelSaleEntity sale = fuelSaleMapper.toEntity(saleDTO);
        
        // Fetch Nozzle and Tank (nozzle-based sales)
        NozzleEntity nozzle = nozzleRepository.findById(saleDTO.getNozzleId())
                .orElseThrow(() -> new RuntimeException("Nozzle not found"));

        // Validate staff assignment to nozzle
        if (nozzle.getAssignedStaffId() != null && !nozzle.getAssignedStaffId().equals(saleDTO.getStaffId())) {
            throw new RuntimeException("Staff is not authorized to operate this nozzle");
        }

        // Validate that the nozzle's tank is mapped to the dispenser (if mappings exist)
        if (nozzle.getDispenserId() != null && nozzle.getTankId() != null) {
            List<DispenserTankMappingEntity> mappings = dispenserTankMappingRepository.findByDispenserId(nozzle.getDispenserId());
            if (mappings != null && !mappings.isEmpty()) {
                boolean isMapped = mappings.stream()
                    .anyMatch(mapping -> mapping.getTank() != null && mapping.getTank().getId().equals(nozzle.getTankId()));
                
                if (!isMapped) {
                    throw new RuntimeException("Nozzle's tank is not mapped to the dispenser");
                }
            }
        }

        FuelTankEntity tank = fuelTankRepository.findById(nozzle.getTankId())
                .orElseThrow(() -> new RuntimeException("Tank not found"));

        // Set nozzle entity
        sale.setNozzle(nozzle);
        
        // Set dispenser from nozzle
        FuelDispenserEntity dispenser = dispenserRepository.findById(nozzle.getDispenserId())
                .orElseThrow(() -> new RuntimeException("Dispenser not found"));
        sale.setDispenser(dispenser);

        // IMPORTANT: tank stock is no longer mutated from individual FuelSale records.
        // The production stock source is the shift/nozzle meter movement posted when the shift closes.
        // Individual FuelSale records are retained only for future automatic dispenser/POS integration
        // and audit/detail reporting, so they cannot double-deduct tank stock.
        sale.setOpeningStock(null);
        sale.setClosingStock(null);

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
