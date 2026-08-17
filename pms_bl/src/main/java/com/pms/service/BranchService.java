package com.pms.service;

import java.util.List;

import com.pms.dto.BranchDetailsDTO;

public interface BranchService {

    List<BranchDetailsDTO> getAllBranches();

    List<BranchDetailsDTO> getBranchesByTenant(Long tenantId);

    BranchDetailsDTO getBranchById(Long id);

    BranchDetailsDTO createBranch(BranchDetailsDTO branchDTO);

    BranchDetailsDTO updateBranch(Long id, BranchDetailsDTO branchDTO);

    void deleteBranch(Long id);
}
