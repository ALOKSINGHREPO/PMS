package com.pms.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.pms.entity.FuelPriceHistoryEntity;
import com.pms.repository.FuelPriceRepository;

@Service
public class FuelPriceService {

    @Autowired
    private FuelPriceRepository fuelPriceRepo;

    // Get the current price for today
    public double getCurrentPrice(String fuelType) {
        List<FuelPriceHistoryEntity> prices = fuelPriceRepo.findLatestPriceByFuelTypeAndDate(fuelType, LocalDate.now());
        return prices.isEmpty() ? 0.0 : prices.get(0).getPrice();
    }

    // Get the price on a specific date (used in back-dated sales)
   /* public double getPriceOnDate(String fuelType, LocalDate date) {
        List<FuelPriceEntity> prices = fuelPriceRepo.findLatestPriceByFuelTypeAndDate(fuelType, date);
        return prices.isEmpty() ? 0.0 : prices.get(0).getPricePerLitre();
    }*/

    // Add new or update price
    public FuelPriceHistoryEntity addPrice(FuelPriceHistoryEntity fuelPrice) {
        return fuelPriceRepo.save(fuelPrice);
    }

    // View all prices
    public List<FuelPriceHistoryEntity> getAllPrices() {
        return fuelPriceRepo.findAll();
    }
}

