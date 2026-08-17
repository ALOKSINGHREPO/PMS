package com.pms.controller;

import java.util.List;

import org.apache.http.HttpStatus;

/**
 * @author Aditya Prasad 
 * @since 02 Feb 2k25
 * @version v1.0.0.1
 */

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.pms.dto.StaffDetailsDTO;
import com.pms.service.StaffDetailsService;
import com.pms.service.AuthService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;
import javax.servlet.http.HttpServletRequest;

@Slf4j
@RestController
@Tag(name = "Staff Details", description = "To Handle the staff related operation")
@RequestMapping("/api/staff")
public class StaffController {

    @Autowired
    private StaffDetailsService staffService;

    @Autowired
    private AuthService authService;

    // -------------------- Create staff --------------------
    @PostMapping
    @Operation(summary = "To get the inactive  Staff", tags = {"Staff Details"})
    public StaffDetailsDTO createStaff(@RequestBody StaffDetailsDTO staff) {
        return staffService.createStaff(staff);
    }

    // -------------------- Get all staff (filtered by tenant and branch for non-admin) -------------------- 
    @GetMapping
    @Operation(summary = "To get all staff", tags = {"Staff Details"})
    public List<StaffDetailsDTO> getAllStaff(HttpServletRequest request, @RequestParam(required = false) Long branchId) {
        try {
            String authHeader = request.getHeader("Authorization");
            
            if (authHeader != null && authHeader.startsWith("Bearer ")) {
                String token = authHeader.substring(7);
                var currentUser = authService.getUserByToken(token);
                
                if (currentUser != null && currentUser.getRole() != null && 
                    !currentUser.getRole().equals("ADMIN")) {
                    // Filter by tenant for non-admin users
                    Long tenantId = currentUser.getTenantId();
                    if (tenantId != null) {
                        var staff = staffService.getStaffByTenant(tenantId).stream()
                            .filter(s -> s.getTenantId() != null && s.getTenantId().equals(tenantId));
                        // Further filter by branch if provided
                        if (branchId != null) {
                            staff = staff.filter(s -> branchId.equals(s.getBranchId()));
                        }
                        return staff.collect(java.util.stream.Collectors.toList());
                    }
                }
            }
            // Admin or no token - return all staff, or filter by branch if provided
            if (branchId != null) {
                return staffService.getAllStaff().stream()
                    .filter(s -> branchId.equals(s.getBranchId()))
                    .collect(java.util.stream.Collectors.toList());
            }
            return staffService.getAllStaff();
        } catch (Exception e) {
            // On error, return all staff
            return staffService.getAllStaff();
        }
    }

    // -------------------- Get staff by id -------------------- 
    @GetMapping("/{id}")
    @Operation(summary = "To get staff by id", tags = {"Staff Details"})
    public StaffDetailsDTO getStaffById(@PathVariable Long id) {
        return staffService.getStaffById(id);
    }
    
    
    // -------------------- Get staff by tenant --------------------
    @GetMapping("/tenant/{tenantId}")
    @Operation(summary = "To get the inactive  Staff", tags = {"Staff Details"})
    public List<StaffDetailsDTO> getStaffByTenant(@PathVariable Long tenantId) {
        return staffService.getStaffByTenant(tenantId);
    }

    // -------------------- Get staff by branch --------------------
    @GetMapping("/branch/{branchId}")
    @Operation(summary = "To get the inactive  Staff", tags = {"Staff Details"})
    public List<StaffDetailsDTO> getStaffByBranch(@PathVariable Long branchId) {
        return staffService.getStaffByBranch(branchId);
    }

    // -------------------- Update staff --------------------
    @PutMapping("/{id}")
    @Operation(summary = "To get the inactive  Staff", tags = {"Staff Details"})
    public StaffDetailsDTO updateStaff(@PathVariable Long id, @RequestBody StaffDetailsDTO staffDTO) {
    	return staffService.updateStaff(id, staffDTO);
    	
    }
    
    
    // Soft Delete Staff
    @PutMapping("/{id}/soft-delete")
    public ResponseEntity<String> softDeleteStaff(@PathVariable Long id) {
        StaffDetailsDTO staffOpt = staffService.getStaffById(id);

        if (staffOpt.getIsActive()) {
        	StaffDetailsDTO staff = staffOpt;
            staff.setIsActive(false);   // mark inactive
            staffService.updateStaff(id , staff);
            return ResponseEntity.ok("Staff soft deleted successfully");
        } else {
            return ResponseEntity.status(HttpStatus.SC_NOT_FOUND)
                                 .body("Staff not found");
        }
    }
    
    

    // -------------------- Delete staff --------------------
    @DeleteMapping("/{id}")
    // ✅ Get inactive staff (optional)
    @Operation(summary = "To get the inactive  Staff", tags = {"Staff Details"})
    public void deleteStaff(@PathVariable Long id) {
    	staffService.deleteStaff(id);
    }
}
    

