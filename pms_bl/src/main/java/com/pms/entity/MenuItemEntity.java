package com.pms.entity;
import java.util.List;

import javax.persistence.CascadeType;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.FetchType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.OneToMany;
import javax.persistence.Table;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonInclude;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;


@Entity
@Table(name ="menu_item")
@Data
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_EMPTY)
@NoArgsConstructor
public class MenuItemEntity {

   
    private int id;
    
    @Id
    private String menu_id;
    
    private String name;
    
    private String title;

    private String caption;

    private String type;

    private String icon;

    private String url;

    private Boolean target;

    private Boolean external;

    private Boolean disabled;

    private String roles; // comma-separated roles: ADMIN,MANAGER,ATTENDANT

    @Column(name = "sort_order")
    private Integer sortOrder;

    @ManyToOne
    @JoinColumn(name = "parent_id")
    private MenuItemEntity parent;

    @JsonIgnoreProperties({"parent"})
    @OneToMany(mappedBy = "parent", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<MenuItemEntity> children;

    // Getters and Setters
}
