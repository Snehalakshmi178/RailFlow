package com.railflow.authservice.dto;

import jakarta.validation.constraints.NotBlank;

@lombok.Data
public class LoginRequest {
    @NotBlank private String email;
    @NotBlank private String password;
}
