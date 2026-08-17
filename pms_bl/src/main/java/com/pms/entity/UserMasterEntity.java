package com.pms.entity;

import javax.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "user_master")
public class UserMasterEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "tenant_id", nullable = false)
    private TenantDetailsEntity tenant;

    @ManyToOne
    @JoinColumn(name = "branch_id", nullable = true)
    private BranchDetailsEntity branch;

    @ManyToOne
    @JoinColumn(name = "team_id", nullable = true)
    private TeamMasterEntity team;

    @ManyToOne
    @JoinColumn(name = "position_id", nullable = true)
    private PositionMasterEntity position;

    @Column(name = "username", nullable = false, unique = true, length = 50)
    private String username;

    @Column(name = "email", length = 150)
    private String email;

    @Column(name = "password", nullable = false)
    private String password;

    @Column(name = "full_name", length = 100)
    private String fullName;

    @Enumerated(EnumType.STRING)
    @Column(name = "role", nullable = false, length = 20)
    private UserRole role = UserRole.MANAGER;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt = LocalDateTime.now();

    @Column(name = "last_login")
    private LocalDateTime lastLogin;

    public enum UserRole {
        ADMIN, TENANT_OWNER, MANAGER, ATTENDANT
    }

    // Constructors
    public UserMasterEntity() {}

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public TenantDetailsEntity getTenant() {
        return tenant;
    }

    public void setTenant(TenantDetailsEntity tenant) {
        this.tenant = tenant;
    }

    public BranchDetailsEntity getBranch() {
        return branch;
    }

    public void setBranch(BranchDetailsEntity branch) {
        this.branch = branch;
    }

    public TeamMasterEntity getTeam() {
        return team;
    }

    public void setTeam(TeamMasterEntity team) {
        this.team = team;
    }

    public PositionMasterEntity getPosition() {
        return position;
    }

    public void setPosition(PositionMasterEntity position) {
        this.position = position;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public UserRole getRole() {
        return role;
    }

    public void setRole(UserRole role) {
        this.role = role;
    }

    public Boolean getIsActive() {
        return isActive;
    }

    public void setIsActive(Boolean isActive) {
        this.isActive = isActive;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public LocalDateTime getLastLogin() {
        return lastLogin;
    }

    public void setLastLogin(LocalDateTime lastLogin) {
        this.lastLogin = lastLogin;
    }

    // Helper methods
    public Long getTenantId() {
        return tenant != null ? tenant.getId() : null;
    }

    public Long getBranchId() {
        return branch != null ? branch.getId() : null;
    }
}
