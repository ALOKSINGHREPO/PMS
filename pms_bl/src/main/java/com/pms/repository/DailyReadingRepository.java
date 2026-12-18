package com.pms.repository;

import com.pms.entity.DailyReadingEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface DailyReadingRepository extends JpaRepository<DailyReadingEntity, Long> {

    List<DailyReadingEntity> findByTenantIdAndBranchId(
            Long tenantId,
            Long branchId);

    List<DailyReadingEntity> findByTenantIdAndBranchIdAndReadingDateBetween(
            Long tenantId,
            Long branchId,
            LocalDate startDate,
            LocalDate endDate);

    List<DailyReadingEntity> findByDispenser_IdAndReadingDate(
            Long dispenserId,
            LocalDate readingDate);

    List<DailyReadingEntity> findByTank_IdAndReadingDate(
            Long tankId,
            LocalDate readingDate);

    List<DailyReadingEntity> findByDispenserTankMapping_IdAndReadingDate(
            Long dispenserTankMappingId,
            LocalDate readingDate);

    @Query("""
        SELECT dr
        FROM DailyReadingEntity dr
        WHERE dr.tenantId = :tenantId
          AND dr.branchId = :branchId
          AND dr.readingDate = :readingDate
        """)
    List<DailyReadingEntity> findByTenantBranchAndDate(
            @Param("tenantId") Long tenantId,
            @Param("branchId") Long branchId,
            @Param("readingDate") LocalDate readingDate);

    @Query("""
        SELECT COALESCE(SUM(dr.totalSales), 0)
        FROM DailyReadingEntity dr
        WHERE dr.tank.id = :tankId
          AND dr.readingDate = :readingDate
        """)
    BigDecimal sumSalesByTankAndDate(
            @Param("tankId") Long tankId,
            @Param("readingDate") LocalDate readingDate);

    @Query("""
        SELECT COALESCE(SUM(dr.totalSales), 0)
        FROM DailyReadingEntity dr
        WHERE dr.dispenser.id = :dispenserId
          AND dr.readingDate = :readingDate
        """)
    BigDecimal sumSalesByDispenserAndDate(
            @Param("dispenserId") Long dispenserId,
            @Param("readingDate") LocalDate readingDate);

    List<DailyReadingEntity> findByDispenserTankMapping_IdAndStatusOrderByCreatedAtDesc(Long dispenserTankMappingId, String status);

    @Query("SELECT dr FROM DailyReadingEntity dr WHERE dr.dispenserTankMapping.id = :mappingId AND dr.closingReading IS NOT NULL ORDER BY dr.createdAt DESC")
    List<DailyReadingEntity> findLatestClosedByMapping(@Param("mappingId") Long mappingId);
}
