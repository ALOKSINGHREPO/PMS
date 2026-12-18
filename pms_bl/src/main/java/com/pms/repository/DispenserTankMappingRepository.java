package com.pms.repository;

import com.pms.entity.DispenserTankMappingEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DispenserTankMappingRepository extends JpaRepository<DispenserTankMappingEntity, Long> {

    List<DispenserTankMappingEntity> findByDispenserId(Long dispenserId);

    List<DispenserTankMappingEntity> findByTankId(Long tankId);

    Optional<DispenserTankMappingEntity> findByDispenserIdAndTankIdAndNozzleId(
            Long dispenserId, Long tankId, Long nozzleId);

    List<DispenserTankMappingEntity> findByNozzleId(Long nozzleId);

    @Query("SELECT dtm FROM DispenserTankMappingEntity dtm WHERE dtm.dispenser.id = :dispenserId AND dtm.status = 'ACTIVE'")
    List<DispenserTankMappingEntity> findActiveMappingsByDispenserId(@Param("dispenserId") Long dispenserId);

    @Query("SELECT dtm FROM DispenserTankMappingEntity dtm WHERE dtm.tank.id = :tankId AND dtm.status = 'ACTIVE'")
    List<DispenserTankMappingEntity> findActiveMappingsByTankId(@Param("tankId") Long tankId);

    void deleteByDispenserId(Long dispenserId);
}