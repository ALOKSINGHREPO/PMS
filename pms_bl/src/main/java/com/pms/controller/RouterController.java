package com.pms.controller;

/**
 * @author Aditya Prasad 
 * @since 02 Feb 2k25
 * @version v1.0.0.1
 */

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@Tag(name = "Server Health", description = "To check server is running or not")
public class RouterController {
	private final static Logger logger = LoggerFactory.getLogger(RouterController.class);
   
	// -------------------- To check server is up and running --------------------
	@GetMapping("/ping")
	@Operation(summary = "ping", tags = {"Server Health"})
	public String showStatus() {
		System.out.println("Request recieved on server");
		return "Service is up and running!!!!!";
	}
}


