package com.railflow.authservice.service;

import java.util.List;

import com.railflow.authservice.dto.UpdateUserRequest;
import com.railflow.authservice.model.User;

public interface UserService {
    List<User> getAllUsers(String statusFilter);
    User getUserById(Long userId);
    User updateUser(Long userId, UpdateUserRequest req);
}
