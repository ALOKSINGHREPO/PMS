package com.pms.controller;

import com.pms.dto.ExpenseDTO;
import com.pms.service.ExpenseService;
import com.pms.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import javax.servlet.http.HttpServletRequest;

@RestController
@Tag(name = "Expense", description = "Expense management with approval workflow")
@RequestMapping("/api/expenses")
public class ExpenseController {

    @Autowired
    private ExpenseService expenseService;

    @Autowired
    private AuthService authService;

    @Operation(summary = "Create new expense")
    @PostMapping
    public ResponseEntity<ExpenseDTO> createExpense(@RequestBody ExpenseDTO expenseDTO) {
        return ResponseEntity.ok(expenseService.createExpense(expenseDTO));
    }

    @Operation(summary = "Update expense")
    @PutMapping("/{id}")
    public ResponseEntity<ExpenseDTO> updateExpense(
            @PathVariable Long id, 
            @RequestBody ExpenseDTO expenseDTO) {
        return ResponseEntity.ok(expenseService.updateExpense(id, expenseDTO));
    }

    @Operation(summary = "Approve expense")
    @PostMapping("/{id}/approve")
    public ResponseEntity<ExpenseDTO> approveExpense(
            @PathVariable Long id,
            @RequestParam Long approvedBy) {
        return ResponseEntity.ok(expenseService.approveExpense(id, approvedBy));
    }

    @Operation(summary = "Reject expense")
    @PostMapping("/{id}/reject")
    public ResponseEntity<ExpenseDTO> rejectExpense(
            @PathVariable Long id,
            @RequestParam Long approvedBy) {
        return ResponseEntity.ok(expenseService.rejectExpense(id, approvedBy));
    }

    @Operation(summary = "Mark expense as paid")
    @PostMapping("/{id}/paid")
    public ResponseEntity<ExpenseDTO> markAsPaid(@PathVariable Long id) {
        return ResponseEntity.ok(expenseService.markAsPaid(id));
    }

    @Operation(summary = "Get expense by ID")
    @GetMapping("/{id}")
    public ResponseEntity<ExpenseDTO> getById(@PathVariable Long id) {
        return ResponseEntity.ok(expenseService.getById(id));
    }

    @Operation(summary = "Get all expenses (filtered by tenant for non-admin)")
    @GetMapping
    public ResponseEntity<List<ExpenseDTO>> getAll(HttpServletRequest request) {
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
                        return ResponseEntity.ok(expenseService.getByTenant(tenantId));
                    }
                }
            }
            // Admin or no token - return all expenses
            return ResponseEntity.ok(expenseService.getAll());
        } catch (Exception e) {
            return ResponseEntity.ok(expenseService.getAll());
        }
    }

    @Operation(summary = "Get expenses by branch")
    @GetMapping("/branch/{branchId}")
    public ResponseEntity<List<ExpenseDTO>> getByBranch(@PathVariable Long branchId) {
        return ResponseEntity.ok(expenseService.getByBranch(branchId));
    }

    @Operation(summary = "Get expenses by date range")
    @GetMapping("/branch/{branchId}/range")
    public ResponseEntity<List<ExpenseDTO>> getByDateRange(
            @PathVariable Long branchId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return ResponseEntity.ok(expenseService.getByDateRange(branchId, startDate, endDate));
    }

    @Operation(summary = "Get expenses by status")
    @GetMapping("/status/{status}")
    public ResponseEntity<List<ExpenseDTO>> getByStatus(@PathVariable String status) {
        return ResponseEntity.ok(expenseService.getByStatus(status));
    }

    @Operation(summary = "Delete expense")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteExpense(@PathVariable Long id) {
        expenseService.deleteExpense(id);
        return ResponseEntity.ok().build();
    }
}
