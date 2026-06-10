package com.railflow.cargoservice.dto;

import com.railflow.cargoservice.enums.Role;
import com.railflow.cargoservice.enums.UserStatus;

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