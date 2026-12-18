package com.pms.service;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pms.entity.FuelDispenserEntity;
import com.pms.repository.FuelDispenserRepository;

import java.util.List;
import java.util.Optional;

@Service
public class FuelDispenserServiceImpl implements FuelDispenserService {

    @Autowired
    private FuelDispenserRepository dispenserRepository;

    public FuelDispenserEntity createDispenser(FuelDispenserEntity d) {
        return dispenserRepository.save(d);
    }

    public List<FuelDispenserEntity> getAllDispensers() {
        return dispenserRepository.findAll();
    }

    public FuelDispenserEntity getDispenserById(Long id) {
        return dispenserRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Dispenser not found with ID: " + id));
    }


    public FuelDispenserEntity updateDispenser(Long id, FuelDispenserEntity d) {
    	FuelDispenserEntity existing = getDispenserById(id);
        existing.setName(d.getName());
        existing.setDispenserCode(d.getDispenserCode());
        existing.setLocation(d.getLocation());
        existing.setStatus(d.getStatus());
        return dispenserRepository.save(existing);
    }

    public void deleteDispenser(Long id) {
    	dispenserRepository.deleteById(id);
    }

	@Override
	public List<FuelDispenserEntity> getDispensersByStatus(Boolean active) {
		// TODO Auto-generated method stub
		return null;
	}



	
}
