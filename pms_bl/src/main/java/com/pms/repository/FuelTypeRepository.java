package com.pms.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.pms.entity.FuelTypeEntity;

@Repository
public interface FuelTypeRepository extends JpaRepository<FuelTypeEntity, Long> {
    List<FuelTypeEntity> findByIsActiveTrue();
}
