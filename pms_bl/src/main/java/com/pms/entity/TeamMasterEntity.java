package com.pms.entity;

import java.util.ArrayList;
import java.util.List;

import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.OneToMany;
import javax.persistence.Table;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "team_master")
public class TeamMasterEntity {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "tenant_id")
    private TenantDetailsEntity tenant;

    @ManyToOne
    @JoinColumn(name = "branch_id", nullable = true)
    private BranchDetailsEntity branch;

    private String name;
    private String description;

    @JsonIgnore
    @OneToMany(mappedBy = "team")
    private List<UserMasterEntity> users = new ArrayList<>();
}

