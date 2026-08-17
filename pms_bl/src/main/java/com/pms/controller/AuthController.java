package com.pms.controller;

import com.pms.dto.LoginDTO;
import com.pms.dto.LoginResponseDTO;
import com.pms.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import javax.servlet.http.HttpServletRequest;

@RestController
@Tag(name = "Authentication", description = "User authentication management")
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private AuthService authService;

    @Operation(summary = "User login")
    @PostMapping("/login")
    public ResponseEntity<LoginResponseDTO> login(@RequestBody LoginDTO loginDTO) {
        try {
            LoginResponseDTO response = authService.login(loginDTO);
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @Operation(summary = "Validate token")
    @PostMapping("/validate")
    public ResponseEntity<LoginResponseDTO> validateToken(@RequestParam String token) {
        try {
            if (authService.validateToken(token)) {
                LoginResponseDTO user = authService.getUserByToken(token);
                return ResponseEntity.ok(user);
            }
            return ResponseEntity.badRequest().build();
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @Operation(summary = "User logout")
    @PostMapping("/logout")
    public ResponseEntity<?> logout(@RequestParam String token) {
        authService.logout(token);
        return ResponseEntity.ok().body("{\"message\":\"Logged out successfully\"}");
    }

    @PostMapping("/verify-password")
    public ResponseEntity<?> verifyPassword(@RequestBody LoginDTO loginDTO, HttpServletRequest request) {
        try {
            // Extract token from Authorization header
            String authHeader = request.getHeader("Authorization");
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return ResponseEntity.status(401).body("{\"message\":\"No token provided\"}");
            }
            
            String token = authHeader.substring(7);
            
            // Validate token and verify password
            if (authService.validateToken(token) && authService.verifyPassword(loginDTO.getUsername(), loginDTO.getPassword())) {
                return ResponseEntity.ok().body("{\"message\":\"Password verified\"}");
            } else {
                return ResponseEntity.status(401).body("{\"message\":\"Invalid password\"}");
            }
        } catch (Exception e) {
            return ResponseEntity.status(500).body("{\"message\":\"Verification failed\"}");
        }
    }

    @Operation(summary = "Get current user")
    @GetMapping("/me")
    public ResponseEntity<LoginResponseDTO> getCurrentUser(@RequestParam String token) {
        try {
            LoginResponseDTO user = authService.getUserByToken(token);
            return ResponseEntity.ok(user);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().build();
        }
    }
}
