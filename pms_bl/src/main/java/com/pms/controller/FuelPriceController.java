package com.pms.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.pms.entity.FuelPriceHistoryEntity;
import com.pms.service.FuelPriceService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/api/fuel-prices")
@Tag(name = "Fuel Price", description = "API for managing fuel price")
public class FuelPriceController {

    @Autowired
    private FuelPriceService priceService;

    @Operation(summary = "Add New Price")
    @PostMapping("/{tenantId}/{branchId}")
    public ResponseEntity<FuelPriceHistoryEntity> addPrice(@PathVariable Long tenantId, @PathVariable Long branchId, @RequestBody FuelPriceHistoryEntity price) {
        price.setTenantId(tenantId);
        return ResponseEntity.ok(priceService.addPrice(price));
    }

    @Operation(summary = "Get Current Price")
    @GetMapping("/current")
    public ResponseEntity<Double> getCurrentPrice(@RequestParam String fuelType) {
        return ResponseEntity.ok(priceService.getCurrentPrice(fuelType));
    }

    //@GetMapping("/by-date")
    //public ResponseEntity<Double> getPriceByDate(
    //        @RequestParam String fuelType,
       //     @RequestParam String date // format: yyyy-MM-dd
   // ) {
       // LocalDate localDate = LocalDate.parse(date);
       // return ResponseEntity.ok(priceService.getPriceOnDate(fuelType, localDate));
   // }

    @Operation(summary = "Get all  Price")
    @GetMapping
    public List<FuelPriceHistoryEntity> getAllPrices() {
        return priceService.getAllPrices();
    }
}

