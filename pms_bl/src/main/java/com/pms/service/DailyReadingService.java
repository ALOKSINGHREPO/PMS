package com.pms.service;

import com.pms.dto.DailyReadingDTO;
import com.pms.entity.DailyReadingEntity;

import java.time.LocalDate;
import java.util.List;

public interface DailyReadingService {
    List<DailyReadingEntity> getAllDailyReadings(Long tenantId, Long branchId);
    List<DailyReadingEntity> getDailyReadingsByDate(Long tenantId, Long branchId, LocalDate date);
    List<DailyReadingEntity> getDailyReadingsByDateRange(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate);
    DailyReadingEntity getDailyReadingById(Long id);
    DailyReadingEntity createDailyReading(DailyReadingEntity dailyReading);
    DailyReadingEntity updateDailyReading(Long id, DailyReadingEntity dailyReading);
    void deleteDailyReading(Long id);
    DailyReadingDTO convertToDTO(DailyReadingEntity entity);
}
