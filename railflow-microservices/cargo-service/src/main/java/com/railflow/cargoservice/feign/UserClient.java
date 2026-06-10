package com.railflow.cargoservice.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import com.railflow.cargoservice.dto.UserResponse;

/**
 * Feign client for auth-service.
 *
 * <p>Replaces the monolith's direct {@code UserRepository} calls from
 * cargo-service code (BookingMapper, BookingServiceImpl).</p>
 */
@FeignClient(name = "auth-service", path = "/internal/users")
public interface UserClient {

    @GetMapping("/{id}")
    UserResponse findById(@PathVariable("id") Long id);

    @GetMapping("/by-email")
    UserResponse findByEmail(@RequestParam("email") String email);
}
