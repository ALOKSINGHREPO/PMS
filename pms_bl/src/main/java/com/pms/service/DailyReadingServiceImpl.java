package com.pms.service;

import com.pms.dto.DailyReadingDTO;
import com.pms.entity.DailyReadingEntity;
import com.pms.repository.DailyReadingRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.pms.entity.TankTransactionEntity;
import com.pms.entity.FuelTankEntity;
import com.pms.repository.TankTransactionRepository;
import com.pms.repository.FuelTankRepository;
import com.pms.utility.FuelTransactionType;

import java.time.LocalDate;
import java.math.BigDecimal;
import java.util.List;

@Service
public class DailyReadingServiceImpl implements DailyReadingService {

    @Autowired
    private DailyReadingRepository dailyReadingRepository;

    @Autowired
    private TankTransactionRepository tankTransactionRepository;

    @Autowired
    private FuelTankRepository fuelTankRepository;

    @Override
    public List<DailyReadingEntity> getAllDailyReadings(Long tenantId, Long branchId) {
        return dailyReadingRepository.findByTenantIdAndBranchId(tenantId, branchId);
    }

    @Override
    public List<DailyReadingEntity> getDailyReadingsByDate(Long tenantId, Long branchId, LocalDate date) {
        return dailyReadingRepository.findByTenantBranchAndDate(tenantId, branchId, date);
    }

    @Override
    public List<DailyReadingEntity> getDailyReadingsByDateRange(Long tenantId, Long branchId, LocalDate startDate, LocalDate endDate) {
        return dailyReadingRepository.findByTenantIdAndBranchIdAndReadingDateBetween(tenantId, branchId, startDate, endDate);
    }

    @Override
    public DailyReadingEntity getDailyReadingById(Long id) {
        return dailyReadingRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Daily reading not found with ID: " + id));
    }

    @Override
    @Transactional
    public DailyReadingEntity createDailyReading(DailyReadingEntity dailyReading) {
        validateMeterReading(dailyReading);
        validateNewShift(dailyReading);
        captureBookTankStock(dailyReading);
        if (dailyReading.getOpeningReading() != null && dailyReading.getClosingReading() != null) {
            postClosedShiftStockMovement(dailyReading);
        }
        calculateTankVariance(dailyReading);
        return dailyReadingRepository.save(dailyReading);
    }

    @Override
    @Transactional
    public DailyReadingEntity updateDailyReading(Long id, DailyReadingEntity updatedReading) {
        DailyReadingEntity existing = getDailyReadingById(id);

        if (Boolean.TRUE.equals(existing.getStockMovementPosted())) {
            throw new IllegalStateException("Closed reading is immutable after tank stock has been posted");
        }

        existing.setDispenserTankMapping(updatedReading.getDispenserTankMapping());
        existing.setDispenser(updatedReading.getDispenser());
        existing.setTank(updatedReading.getTank());
        existing.setReadingDate(updatedReading.getReadingDate());
        existing.setOpeningReading(updatedReading.getOpeningReading());
        existing.setClosingReading(updatedReading.getClosingReading());
        existing.setStaffId(updatedReading.getStaffId());
        existing.setShift(updatedReading.getShift());
        existing.setNotes(updatedReading.getNotes());
        existing.setStatus(updatedReading.getStatus());
        existing.setPhysicalTankReading(updatedReading.getPhysicalTankReading());
        existing.setBookTankStock(updatedReading.getBookTankStock());
        existing.setExpectedSalesAmount(updatedReading.getExpectedSalesAmount());

        validateMeterReading(existing);
        captureBookTankStock(existing);
        if (existing.getOpeningReading() != null && existing.getClosingReading() != null) {
            postClosedShiftStockMovement(existing);
        } else {
            calculateTankVariance(existing);
        }
        return dailyReadingRepository.save(existing);
    }

    private void validateNewShift(DailyReadingEntity reading) {
        if (reading.getDispenserTankMapping() == null || reading.getDispenserTankMapping().getId() == null) {
            throw new IllegalArgumentException("Nozzle/dispenser mapping is required");
        }
        if ("OPEN".equalsIgnoreCase(reading.getStatus()) || reading.getClosingReading() == null) {
            if (!dailyReadingRepository.findByDispenserTankMapping_IdAndStatusOrderByCreatedAtDesc(
                    reading.getDispenserTankMapping().getId(), "OPEN").isEmpty()) {
                throw new IllegalStateException("This nozzle already has an open shift");
            }
        }
        List<DailyReadingEntity> previous = dailyReadingRepository.findLatestClosedByMapping(reading.getDispenserTankMapping().getId());
        if (!previous.isEmpty() && previous.get(0).getClosingReading() != null && reading.getOpeningReading() != null
                && reading.getOpeningReading().compareTo(previous.get(0).getClosingReading()) != 0) {
            throw new IllegalStateException("Opening meter must match the previous closing meter for this nozzle");
        }
    }

    private void validateMeterReading(DailyReadingEntity reading) {
        if (reading.getOpeningReading() != null && reading.getClosingReading() != null
                && reading.getClosingReading().compareTo(reading.getOpeningReading()) < 0) {
            throw new IllegalArgumentException("Closing dispenser reading cannot be lower than opening reading");
        }
    }

    private void postClosedShiftStockMovement(DailyReadingEntity reading) {
        if (Boolean.TRUE.equals(reading.getStockMovementPosted())) {
            return;
        }
        if (reading.getTank() == null) {
            throw new IllegalArgumentException("A tank is required to post dispenser movement");
        }

        BigDecimal litresDispensed = reading.getClosingReading().subtract(reading.getOpeningReading());
        FuelTankEntity tank = fuelTankRepository.findById(reading.getTank().getId())
                .orElseThrow(() -> new IllegalArgumentException("Tank not found"));
        BigDecimal current = tank.getCurrentLevel() == null ? BigDecimal.ZERO : tank.getCurrentLevel();
        BigDecimal closing = current.subtract(litresDispensed);
        if (closing.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalStateException("Tank stock would become negative. Verify tank stock and meter readings before closing the shift");
        }

        TankTransactionEntity tx = new TankTransactionEntity();
        tx.setTank(tank);
        tx.setTenantId(reading.getTenantId());
        tx.setBranchId(reading.getBranchId());
        tx.setTransactionDate(java.time.LocalDateTime.now());
        tx.setTransactionType(FuelTransactionType.SALE);
        tx.setQuantity(litresDispensed.negate().doubleValue());
        tx.setRemarks("Shift meter dispensing: " + litresDispensed + " L; dispenser="
                + (reading.getDispenser() != null ? reading.getDispenser().getDispenserCode() : "N/A")
                + ", nozzle=" + (reading.getDispenserTankMapping() != null ? reading.getDispenserTankMapping().getNozzleNumber() : "N/A"));
        tankTransactionRepository.save(tx);

        tank.setCurrentLevel(closing);
        fuelTankRepository.save(tank);

        reading.setTotalSales(litresDispensed);
        reading.setStockMovementPosted(true);
        if ("OPEN".equalsIgnoreCase(reading.getStatus())) {
            reading.setStatus("CLOSED");
        }
        calculateTankVariance(reading);
    }

    private void captureBookTankStock(DailyReadingEntity reading) {
        if (reading.getPhysicalTankReading() == null || reading.getTank() == null || reading.getTank().getId() == null) {
            return;
        }
        FuelTankEntity tank = fuelTankRepository.findById(reading.getTank().getId())
                .orElseThrow(() -> new IllegalArgumentException("Tank not found"));
        reading.setBookTankStock(tank.getCurrentLevel() == null ? BigDecimal.ZERO : tank.getCurrentLevel());
    }

    private void calculateTankVariance(DailyReadingEntity reading) {
        if (reading.getPhysicalTankReading() != null && reading.getBookTankStock() != null) {
            reading.setTankVariance(reading.getPhysicalTankReading().subtract(reading.getBookTankStock()));
        }
    }

    @Override
    public void deleteDailyReading(Long id) {
        DailyReadingEntity existing = getDailyReadingById(id);
        if (Boolean.TRUE.equals(existing.getStockMovementPosted())) {
            throw new IllegalStateException("A closed reading cannot be deleted because it has a tank ledger movement");
        }
        dailyReadingRepository.deleteById(id);
    }

    @Override
    public DailyReadingDTO convertToDTO(DailyReadingEntity entity) {
        DailyReadingDTO dto = new DailyReadingDTO();
        dto.setId(entity.getId());
        dto.setTenantId(entity.getTenantId());
        dto.setBranchId(entity.getBranchId());
        dto.setDispenserTankMappingId(entity.getDispenserTankMapping() != null ? entity.getDispenserTankMapping().getId() : null);
        dto.setDispenserId(entity.getDispenser() != null ? entity.getDispenser().getId() : null);
        dto.setDispenserCode(entity.getDispenser() != null ? entity.getDispenser().getDispenserCode() : null);
        dto.setDispenserName(entity.getDispenser() != null ? entity.getDispenser().getName() : null);
        dto.setDispenserLocation(entity.getDispenser() != null ? entity.getDispenser().getLocation() : null);
        dto.setTankId(entity.getTank() != null ? entity.getTank().getId() : null);
        dto.setTankName(entity.getTank() != null ? entity.getTank().getTankName() : null);
        dto.setNozzleNumber(entity.getDispenserTankMapping() != null ? entity.getDispenserTankMapping().getNozzleNumber() : null);
        dto.setReadingDate(entity.getReadingDate());
        dto.setOpeningReading(entity.getOpeningReading());
        dto.setClosingReading(entity.getClosingReading());
        dto.setTotalSales(entity.getTotalSales());
        dto.setExpectedSalesAmount(entity.getExpectedSalesAmount());
        dto.setPhysicalTankReading(entity.getPhysicalTankReading());
        dto.setBookTankStock(entity.getBookTankStock());
        dto.setTankVariance(entity.getTankVariance());
        dto.setStockMovementPosted(entity.getStockMovementPosted());
        dto.setStaffId(entity.getStaffId());
        dto.setShift(entity.getShift());
        dto.setNotes(entity.getNotes());
        dto.setStatus(entity.getStatus());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        return dto;
    }
}
