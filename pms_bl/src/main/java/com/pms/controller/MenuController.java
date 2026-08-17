package com.pms.controller;

import java.util.HashMap;
import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.pms.service.MenuService;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController

@RequestMapping("/api")
public class MenuController {

	private final static Logger logger = LoggerFactory.getLogger(MenuController.class);
	
	@Autowired
    private MenuService menuService;
	
	// -------------------- Get all menus --------------------
	@GetMapping("/menus")
	@Operation(summary = "Get all menus", tags = "Menu Management")
    public ResponseEntity<?>  getMenuTree(@org.springframework.web.bind.annotation.RequestParam(required = false) String role) {
		Map<String, Object> menuMap = new HashMap<>();
		if (role != null && !role.isEmpty()) {
			menuMap.put("items", menuService.getMenuTreeByRole(role));
		} else {
			menuMap.put("items", menuService.getMenuTree());
		}
        return ResponseEntity.ok(menuMap); // HTTP 200 OK with body
    }
	    
}
