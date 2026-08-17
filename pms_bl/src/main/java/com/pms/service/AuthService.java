package com.pms.service;

import com.pms.dto.LoginDTO;
import com.pms.dto.LoginResponseDTO;

public interface AuthService {
    
    LoginResponseDTO login(LoginDTO loginDTO);
    
    boolean validateToken(String token);
    
    LoginResponseDTO getUserByToken(String token);
    
    void logout(String token);
    
    boolean verifyPassword(String username, String password);

    LoginResponseDTO authenticate(String username, String password);
}
