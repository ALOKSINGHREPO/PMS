package com.pms.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pms.entity.FuelTypeEntity;
import com.pms.repository.FuelTypeRepository;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/fuel-type")
@Tag(name = "Fuel Type", description = "API for managing fuel types")
public class FuelTypeController {

    @Autowired
    private FuelTypeRepository fuelTypeRepository;

    @Operation(summary = "Get all active fuel types")
    @GetMapping
    public List<FuelTypeEntity> getAllFuelTypes() {
        return fuelTypeRepository.findByIsActiveTrue();
    }
}
