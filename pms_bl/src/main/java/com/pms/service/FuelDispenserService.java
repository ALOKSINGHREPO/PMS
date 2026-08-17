package com.pms.service;



import java.util.List;
import java.util.Optional;

import com.pms.entity.FuelDispenserEntity;

public interface FuelDispenserService {

	FuelDispenserEntity createDispenser(FuelDispenserEntity dispenser);
    List<FuelDispenserEntity> getAllDispensers();
    FuelDispenserEntity getDispenserById(Long id);
    FuelDispenserEntity updateDispenser(Long id, FuelDispenserEntity dispenser);
    void deleteDispenser(Long id);
    List<FuelDispenserEntity> getDispensersByStatus(Boolean active);
}
