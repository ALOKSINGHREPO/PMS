package com.pms.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pms.MapStructMapper.StaffMapper;
import com.pms.dto.StaffDetailsDTO;
import com.pms.entity.BranchDetailsEntity;
import com.pms.entity.StaffDetailsEntity;
import com.pms.entity.TenantDetailsEntity;
import com.pms.entity.UserMasterEntity;
import com.pms.repository.BranchRepository;
import com.pms.repository.StaffDetailsRepository;
import com.pms.repository.TenantRepository;
import com.pms.repository.UserMasterRepository;

import java.util.List;
import java.util.Optional;

@Service
public class StaffDetailsServiceImpl implements StaffDetailsService {

	@Autowired
	private StaffDetailsRepository staffRepository;

	@Autowired
	private StaffMapper staffMapper;

	@Autowired
	private UserMasterRepository userMasterRepository;

	@Autowired
	private TenantRepository tenantRepository;

	@Autowired
	private BranchRepository branchRepository;

	@Override
	@Transactional
	public StaffDetailsDTO createStaff(StaffDetailsDTO dto) {
		StaffDetailsEntity staff = staffMapper.toEntity(dto);
		StaffDetailsEntity savedStaff = staffRepository.save(staff);
		
		// Create user login account if allowLogin is enabled
		if (Boolean.TRUE.equals(dto.getAllowLogin()) && dto.getUsername() != null && !dto.getUsername().isEmpty()) {
			createUserLogin(dto, savedStaff);
		}
		
		return staffMapper.toDto(savedStaff);
	}

	private void createUserLogin(StaffDetailsDTO dto, StaffDetailsEntity staff) {
		if (userMasterRepository.existsByUsername(dto.getUsername())) {
			throw new RuntimeException("Username already exists: " + dto.getUsername());
		}
		
		UserMasterEntity user = new UserMasterEntity();
		user.setUsername(dto.getUsername());
		user.setPassword(dto.getPassword());
		user.setEmail(dto.getEmail());
		user.setFullName(dto.getName());
		user.setIsActive(true);
		
		// Map staff role to user role
		UserMasterEntity.UserRole userRole = mapStaffRoleToUserRole(dto.getRole());
		user.setRole(userRole);
		
		// Set tenant
		if (dto.getTenantId() != null) {
			TenantDetailsEntity tenant = tenantRepository.findById(dto.getTenantId())
					.orElseThrow(() -> new RuntimeException("Tenant not found"));
			user.setTenant(tenant);
		}
		
		// Set branch
		if (dto.getBranchId() != null) {
			BranchDetailsEntity branch = branchRepository.findById(dto.getBranchId())
					.orElseThrow(() -> new RuntimeException("Branch not found"));
			user.setBranch(branch);
		}
		
		userMasterRepository.save(user);
	}

	private UserMasterEntity.UserRole mapStaffRoleToUserRole(String staffRole) {
		if (staffRole == null) return UserMasterEntity.UserRole.ATTENDANT;
		switch (staffRole.toUpperCase()) {
			case "MANAGER":
				return UserMasterEntity.UserRole.MANAGER;
			case "ADMIN":
				return UserMasterEntity.UserRole.ADMIN;
			case "TENANT_OWNER":
				return UserMasterEntity.UserRole.TENANT_OWNER;
			default:
				return UserMasterEntity.UserRole.ATTENDANT;
		}
	}

	@Override
	public List<StaffDetailsDTO> getAllStaff() {

		return staffMapper.toDtoList(staffRepository.findByIsActiveTrue());
	}

	@Override
	public StaffDetailsDTO getStaffById(Long id) {

		StaffDetailsEntity staff = staffRepository.findById(id)
				.orElseThrow(() -> new RuntimeException("Staff not found"));
		return staffMapper.toDto(staff);

	}

	public StaffDetailsDTO updateStaff(Long id, StaffDetailsDTO dto) {
		StaffDetailsEntity existing = staffRepository.findById(id)
				.orElseThrow(() -> new RuntimeException("Staff not found"));
		StaffDetailsEntity updated = staffMapper.toEntity(dto);
		updated.setId(existing.getId()); // Preserve ID
		return staffMapper.toDto(staffRepository.save(updated));
	}

	@Override
	public boolean deleteStaff(Long id) {
		try {
			staffRepository.deleteById(id);
			return true;
		} catch (EmptyResultDataAccessException e) {
			return false;
		}
	}

	
	public List<StaffDetailsDTO> getAllActiveStaff() {
        return staffMapper.toDtoList(staffRepository.findByIsActiveTrue());
    }
	
	public List<StaffDetailsDTO> getByTenantIdAndIsActiveTrue(Long tenantId) {
        return staffMapper.toDtoList(staffRepository.findByTenantIdAndIsActiveTrue(tenantId));
    }
	
	public List<StaffDetailsDTO> getByBranchIdAndIsActiveTrue(Long branchId) {
        return staffMapper.toDtoList(staffRepository.findByBranchIdAndIsActiveTrue(branchId));
    }
	

	public boolean softDeleteStaff(Long id) {
		Optional<StaffDetailsEntity> optionalStaff = staffRepository.findById(id);
		if (optionalStaff.isPresent()) {
			StaffDetailsEntity staff = optionalStaff.get();
			staff.setIsActive(false);
			staffRepository.save(staff);
			return true;
		} else {
			throw new RuntimeException("Staff not found");
		}
	}

	
	@Override
	public List<StaffDetailsDTO> getStaffByTenant(Long tenantId) {
		
		return staffMapper.toDtoList(staffRepository.findByTenantId(tenantId));
	}

	@Override
	public List<StaffDetailsDTO> getStaffByBranch(Long branchId) {
		return staffMapper.toDtoList(staffRepository.findByBranchId(branchId));
	}

	@Override
	public List<StaffDetailsEntity> getActiveStaff() {
		// TODO Auto-generated method stub
		return null;
	}

	@Override
	public List<StaffDetailsEntity> getInactiveStaff() {
		// TODO Auto-generated method stub
		return null;
	}
}
