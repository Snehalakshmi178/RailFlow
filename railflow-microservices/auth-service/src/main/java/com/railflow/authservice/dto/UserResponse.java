package com.railflow.authservice.dto;

import com.railflow.authservice.enums.Role;
import com.railflow.authservice.enums.UserStatus;

import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@NoArgsConstructor
public class UserResponse {

    private Long id;
    private String name;
    private String email;
    private Role role;
    private UserStatus status;

   
}