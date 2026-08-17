package com.pms.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pms.dto.BranchDetailsDTO;
import com.pms.service.BranchService;
import com.pms.service.AuthService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;

import java.util.List;
import javax.servlet.http.HttpServletRequest;

@RestController
@RequestMapping("/api/branch")
@Tag(name = "Branch Details", description = "To handle the branch related operation")
public class BranchController {

	@Autowired
    private  BranchService branchService;

	@Autowired
	private AuthService authService;

    // ✅ Get all branches (filtered by tenant for non-admin)
	@GetMapping("/getAllBranch")
    @Operation(summary = "Get all branches (filtered by tenant for non-admin)", tags = {"Branch Details"})
    public ResponseEntity<List<BranchDetailsDTO>> getAllBranches(HttpServletRequest request, @RequestParam(required = false) Long branchId) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            var currentUser = authService.getUserByToken(token);
            if (currentUser != null && currentUser.getRole() != null &&
                !currentUser.getRole().equals("ADMIN")) {
                Long tenantId = currentUser.getTenantId();
                if (tenantId != null) {
                    var branches = branchService.getBranchesByTenant(tenantId);
                    // Further filter by branch if provided
                    if (branchId != null) {
                        branches = branches.stream()
                            .filter(branch -> branchId.equals(branch.getId()))
                            .collect(java.util.stream.Collectors.toList());
                    }
                    return ResponseEntity.ok(branches);
                }
            }
        }
        // Admin or no token - return all branches, or filter by branch if provided
        if (branchId != null) {
            return ResponseEntity.ok(branchService.getAllBranches().stream()
                .filter(branch -> branchId.equals(branch.getId()))
                .collect(java.util.stream.Collectors.toList()));
        }
        return ResponseEntity.ok(branchService.getAllBranches());
    }

    // ✅ Get branch by ID
    @GetMapping("/{id}")
    public ResponseEntity<BranchDetailsDTO> getBranchById(@PathVariable Long id) {
        return ResponseEntity.ok(branchService.getBranchById(id));
    }

    // ✅ Create branch
    @PostMapping
    public ResponseEntity<BranchDetailsDTO> createBranch(@RequestBody BranchDetailsDTO branchDTO) {
        return ResponseEntity.ok(branchService.createBranch(branchDTO));
    }

    // ✅ Update branch
    @PutMapping("/{id}")
    public ResponseEntity<BranchDetailsDTO> updateBranch(@PathVariable Long id,
                                                  @RequestBody BranchDetailsDTO branchDTO) {
        return ResponseEntity.ok(branchService.updateBranch(id, branchDTO));
    }

    // ✅ Soft delete branch (set active=false if you add `isActive`)
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBranch(@PathVariable Long id) {
        branchService.deleteBranch(id);
        return ResponseEntity.noContent().build();
    }
}