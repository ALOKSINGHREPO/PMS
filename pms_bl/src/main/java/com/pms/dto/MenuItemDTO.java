package com.pms.dto;

import java.time.LocalDateTime;
import java.util.List;

import com.pms.entity.MenuItemEntity;

import lombok.Getter;
import lombok.Setter;
import lombok.ToString;


@ToString
public class MenuItemDTO {
   
	private List<MenuItemEntity> menus;

	public List<MenuItemEntity> getMenus() {
		return menus;
	}

	public void setMenus(List<MenuItemEntity> menus) {
		this.menus = menus;
	}
  
	
}

