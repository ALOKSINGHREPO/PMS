package com.pms.MapStructMapper;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import com.pms.dto.FuelShiftDTO;
import com.pms.entity.FuelDispenserEntity;
import com.pms.entity.FuelShiftEntity;
import com.pms.entity.FuelTankEntity;
import com.pms.entity.FuelTypeEntity;
import com.pms.entity.NozzleEntity;
import com.pms.entity.StaffDetailsEntity;
import com.pms.repository.FuelDispenserRepository;
import com.pms.repository.FuelTankRepository;
import com.pms.repository.FuelTypeRepository;
import com.pms.repository.NozzleRepository;
import com.pms.repository.StaffDetailsRepository;

@Component
public class FuelShiftMapper {

    @Autowired
    private StaffDetailsRepository staffDetailsRepository;

    @Autowired
    private FuelDispenserRepository fuelDispenserRepository;

    @Autowired
    private NozzleRepository nozzleRepository;

    @Autowired
    private FuelTankRepository fuelTankRepository;

    @Autowired
    private FuelTypeRepository fuelTypeRepository;


    public FuelShiftDTO toDTO(FuelShiftEntity entity) {

        FuelShiftDTO dto = new FuelShiftDTO();

        // =====================================================
        // BASIC
        // =====================================================

        dto.setId(entity.getId());
        dto.setTenantId(entity.getTenantId());
        dto.setBranchId(entity.getBranchId());

        // =====================================================
        // IDS
        // =====================================================

        dto.setStaffId(entity.getStaffId());
        dto.setDispenserId(entity.getDispenserId());
        dto.setNozzleId(entity.getNozzleId());
        dto.setTankId(entity.getTankId());
        dto.setFuelTypeId(entity.getFuelTypeId());

        // =====================================================
        // STAFF
        // =====================================================

        if (entity.getStaffId() != null) {

            try {

                StaffDetailsEntity staff =
                        staffDetailsRepository
                                .findById(entity.getStaffId())
                                .orElse(null);

                if (staff != null) {
                    dto.setStaffName(staff.getName());
                }

            } catch (Exception ex) {

                System.err.println(
                        "Unable to load staff information for shift "
                                + entity.getId()
                                + ": "
                                + ex.getMessage()
                );
            }
        }

        // =====================================================
        // DISPENSER
        // =====================================================

        if (entity.getDispenserId() != null) {

            try {

                FuelDispenserEntity dispenser =
                        fuelDispenserRepository
                                .findById(entity.getDispenserId())
                                .orElse(null);

                if (dispenser != null) {
                    dto.setDispenserName(dispenser.getName());
                }

            } catch (Exception ex) {

                System.err.println(
                        "Unable to load dispenser information for shift "
                                + entity.getId()
                                + ": "
                                + ex.getMessage()
                );
            }
        }

        // =====================================================
        // NOZZLE
        // =====================================================

        if (entity.getNozzleId() != null) {

            try {

                NozzleEntity nozzle =
                        nozzleRepository
                                .findById(entity.getNozzleId())
                                .orElse(null);

                if (nozzle != null) {

                    dto.setNozzleName(
                            nozzle.getNozzleName()
                    );

                    dto.setNozzleNumber(
                            nozzle.getNozzleNumber()
                    );
                }

            } catch (Exception ex) {

                System.err.println(
                        "Unable to load nozzle information for shift "
                                + entity.getId()
                                + ": "
                                + ex.getMessage()
                );
            }
        }

        // =====================================================
        // TANK
        // =====================================================

        if (entity.getTankId() != null) {

            try {

                FuelTankEntity tank =
                        fuelTankRepository
                                .findById(entity.getTankId())
                                .orElse(null);

                if (tank != null) {
                    dto.setTankName(tank.getTankName());
                }

            } catch (Exception ex) {

                System.err.println(
                        "Unable to load tank information for shift "
                                + entity.getId()
                                + ": "
                                + ex.getMessage()
                );
            }
        }

        // =====================================================
        // FUEL TYPE
        // =====================================================

        if (entity.getFuelTypeId() != null) {

            try {

                FuelTypeEntity fuelType =
                        fuelTypeRepository
                                .findById(entity.getFuelTypeId())
                                .orElse(null);

                if (fuelType != null) {
                    dto.setFuelTypeName(fuelType.getName());
                }

            } catch (Exception ex) {

                System.err.println(
                        "Unable to load fuel type information for shift "
                                + entity.getId()
                                + ": "
                                + ex.getMessage()
                );
            }
        }

        // =====================================================
        // SHIFT
        // =====================================================

        dto.setShiftNumber(
                entity.getShiftNumber()
        );

        // =====================================================
        // METER
        // =====================================================

        dto.setOpeningMeter(
                entity.getOpeningMeter()
        );

        dto.setClosingMeter(
                entity.getClosingMeter()
        );

        dto.setLitresSold(
                entity.getLitresSold()
        );

        // =====================================================
        // STATUS
        // =====================================================

        dto.setStatus(
                entity.getStatus()
        );

        // =====================================================
        // DATES
        // =====================================================

        dto.setStartedAt(
                entity.getStartedAt()
        );

        dto.setClosedAt(
                entity.getClosedAt()
        );

        // =====================================================
        // NOTES
        // =====================================================

        dto.setNotes(
                entity.getNotes()
        );

        return dto;
    }
}

