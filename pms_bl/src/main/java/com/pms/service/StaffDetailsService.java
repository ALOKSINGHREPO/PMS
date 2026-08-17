package com.pms.service;

import java.util.List;
import java.util.Optional;

import com.pms.dto.StaffDetailsDTO;
import com.pms.entity.StaffDetailsEntity;

public interface StaffDetailsService {


	StaffDetailsDTO createStaff(StaffDetailsDTO staff);

    List<StaffDetailsDTO> getAllStaff();

    StaffDetailsDTO getStaffById(Long id);

    StaffDetailsDTO updateStaff(Long id, StaffDetailsDTO updatedStaff);

    boolean deleteStaff(Long id);

    boolean softDeleteStaff(Long id);
    
    List<StaffDetailsEntity> getActiveStaff();

    List<StaffDetailsEntity> getInactiveStaff();

	List<StaffDetailsDTO> getStaffByTenant(Long tenantId);

	List<StaffDetailsDTO> getStaffByBranch(Long branchId);
}