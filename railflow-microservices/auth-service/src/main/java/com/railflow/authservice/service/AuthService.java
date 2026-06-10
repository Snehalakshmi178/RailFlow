package com.railflow.authservice.service;
 
import com.railflow.authservice.dto.ChangePasswordRequest;
import com.railflow.authservice.dto.ForgotPasswordRequest;
import com.railflow.authservice.dto.JwtResponse;
import com.railflow.authservice.dto.LoginRequest;
import com.railflow.authservice.dto.RegisterRequest;
import com.railflow.authservice.dto.RegisterResponse;
import com.railflow.authservice.dto.ResetPasswordRequest;
 
public interface AuthService {
    RegisterResponse register(RegisterRequest req);
    JwtResponse login(LoginRequest req);
    String forgotPassword(ForgotPasswordRequest req);
    void resetPassword(ResetPasswordRequest req);
    void changePassword(String email, ChangePasswordRequest req);
}