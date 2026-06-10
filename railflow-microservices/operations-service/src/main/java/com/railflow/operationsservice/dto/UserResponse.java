package com.railflow.operationsservice.dto;

import com.railflow.operationsservice.enums.Role;
import com.railflow.operationsservice.enums.UserStatus;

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