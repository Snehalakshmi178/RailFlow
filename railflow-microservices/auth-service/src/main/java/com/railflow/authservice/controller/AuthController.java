package com.railflow.authservice.controller;
 
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.railflow.authservice.api.APIResponse;
import com.railflow.authservice.dto.ChangePasswordRequest;
import com.railflow.authservice.dto.ForgotPasswordRequest;
import com.railflow.authservice.dto.JwtResponse;
import com.railflow.authservice.dto.LoginRequest;
import com.railflow.authservice.dto.RegisterRequest;
import com.railflow.authservice.dto.RegisterResponse;
import com.railflow.authservice.dto.ResetPasswordRequest;
import com.railflow.authservice.service.AuthService;

import jakarta.validation.Valid;
 
@RestController
@RequestMapping("/api/auth")
public class AuthController {
 
    private final AuthService authService;
 
    public AuthController(AuthService authService) {
        this.authService = authService;
    }
 
   
    @PostMapping("/register")
    public ResponseEntity<APIResponse<RegisterResponse>> register(
            @Valid @RequestBody RegisterRequest req) {
 
        RegisterResponse res = authService.register(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(APIResponse.success("User registered successfully", res));
    }
 
    
    @PostMapping("/login")
    public ResponseEntity<APIResponse<JwtResponse>> login(
            @Valid @RequestBody LoginRequest req) {
 
        JwtResponse res = authService.login(req);
        return ResponseEntity.ok(
                APIResponse.success("Login successful", res));
    }
 
    
    @PostMapping("/forgot-password")
    public ResponseEntity<APIResponse<String>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest req) {
 
        String token = authService.forgotPassword(req);
        return ResponseEntity.ok(
                APIResponse.success("Use this token to reset your password", token));
    }
 
   
    @PutMapping("/reset-password")
    public ResponseEntity<APIResponse<Void>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest req) {
 
        authService.resetPassword(req);
        return ResponseEntity.ok(
                APIResponse.success("Password reset successfully"));
    }
 
   
    @PutMapping("/change-password")
    public ResponseEntity<APIResponse<Void>> changePassword(
            @Valid @RequestBody ChangePasswordRequest req,
            Authentication auth) {
 
        authService.changePassword(auth.getName(), req);
        return ResponseEntity.ok(
                APIResponse.success("Password changed successfully"));
    }
}