package com.railflow.operationsservice.feign;

import java.util.List;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import com.railflow.operationsservice.dto.UserResponse;
import com.railflow.operationsservice.enums.Role;

/**
 * Feign client for auth-service.
 *
 * <p>Replaces the monolith's direct {@code UserRepository} calls from
 * operations-service code (TaskServiceImpl, NotificationServiceImpl).</p>
 */
@FeignClient(name = "auth-service", path = "/internal/users")
public interface UserClient {

    @GetMapping("/{id}")
    UserResponse findById(@PathVariable("id") Long id);

    @GetMapping("/by-email")
    UserResponse findByEmail(@RequestParam("email") String email);

    /** Find all users with the given role. */
    @GetMapping("/by-role")
    List<UserResponse> findByRole(@RequestParam("role") Role role);

    /** Find all users. */
    @GetMapping
    List<UserResponse> findAll();
}
