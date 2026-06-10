package com.railflow.assetservice.dto;

import com.railflow.assetservice.enums.Role;
import com.railflow.assetservice.enums.UserStatus;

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