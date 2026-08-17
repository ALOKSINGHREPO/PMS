package com.pms.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pms.entity.TankTransactionEntity;

public interface TankTransactionRepository extends JpaRepository<TankTransactionEntity, Long> {
    List<TankTransactionEntity> findByTankId(Long tankId);
}
