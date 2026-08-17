package com.pms.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.pms.entity.FuelPriceHistoryEntity;

@Repository
public interface FuelPriceRepository extends JpaRepository<FuelPriceHistoryEntity, Long> {

    // Get latest price on or before a given date
    @Query("SELECT f FROM FuelPriceHistoryEntity f WHERE f.fuelType = :fuelType AND f.effectiveDate <= :date ORDER BY f.effectiveDate DESC")
    List<FuelPriceHistoryEntity> findLatestPriceByFuelTypeAndDate(
        @Param("fuelType") String fuelType,
        @Param("date") LocalDate date
    );
}