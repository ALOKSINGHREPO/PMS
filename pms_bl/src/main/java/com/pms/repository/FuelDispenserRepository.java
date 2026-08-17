package com.pms.repository;


import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.pms.entity.FuelDispenserEntity;

@Repository
public interface FuelDispenserRepository extends JpaRepository<FuelDispenserEntity, Long> {
}
