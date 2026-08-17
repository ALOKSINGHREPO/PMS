package com.pms.service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import javax.transaction.Transactional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pms.entity.FuelTankEntity;
import com.pms.entity.TankTransactionEntity;
import com.pms.repository.FuelTankRepository;
import com.pms.repository.TankTransactionRepository;

@Service
public class FuelTankService {

    @Autowired
    private FuelTankRepository fuelTankRepository;

    @Autowired
    private TankTransactionRepository tankTransactionRepository;

    @Transactional
    public TankTransactionEntity addTransaction(TankTransactionEntity transaction) {
        // Update tank level
        FuelTankEntity tank = transaction.getTank();
        BigDecimal newLevel = tank.getCurrentLevel().add(new BigDecimal(transaction.getQuantity()));
        if (newLevel.compareTo(new BigDecimal("0")) < 0) {
            throw new RuntimeException("Insufficient fuel in tank!");
        }
        tank.setCurrentLevel(newLevel);
        tank.setUpdatedAt(LocalDateTime.now());
        fuelTankRepository.save(tank);

        // Save transaction
        transaction.setCreatedAt(LocalDateTime.now());
        transaction.setUpdatedAt(LocalDateTime.now());
        return tankTransactionRepository.save(transaction);
    }

    public List<FuelTankEntity> findByTenantIdAndBranchId(Long tenantId, Long branchId) {
        return fuelTankRepository.findByBranchIdAndTenantId(branchId, tenantId);
    }

    // Dry level alert
    public List<FuelTankEntity> getDryTanks(double thresholdPercent) {
        return fuelTankRepository.findAll().stream()
                .filter(tank -> tank.getCurrentLevel() != null 
                             && tank.getCapacity() != null
                             && tank.getCurrentLevel().compareTo(new BigDecimal(tank.getCapacity() * thresholdPercent / 100)) <= 0)
                .collect(Collectors.toList());
    }
}
