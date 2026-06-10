package com.railflow.assetservice.feign;

import java.util.List;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

import com.railflow.assetservice.dto.UserResponse;
import com.railflow.assetservice.enums.Role;
import com.railflow.assetservice.enums.UserStatus;

/**
 * Feign client for auth-service.
 *
 * <p>
 * Replaces the monolith's direct {@code UserRepository} calls from
 * asset-service code. The endpoints listed here MUST exist in auth-service's
 * UserInternalController at {@code /internal/users}.
 * </p>
 */
@FeignClient(name = "auth-service", path = "/internal/users")
public interface UserClient {

	/** Find a user by id. */
	@GetMapping("/{id}")
	UserResponse findById(@PathVariable("id") Long id);

	/** Find a user by email. */
	@GetMapping("/by-email")
	UserResponse findByEmail(@RequestParam("email") String email);

	/** Find all users with any of the given roles. */
	@GetMapping("/by-roles")
	List<UserResponse> findByRoleIn(@RequestParam("roles") List<Role> roles);

	/** Find all users with the given single role. */
	@GetMapping("/by-role")
	List<UserResponse> findByRole(@RequestParam("role") Role role);

	/** Find all users. */
	@GetMapping
	List<UserResponse> findAll();
	
	
	@PutMapping("/{id}/status")
	void updateUserStatus(@PathVariable("id") Long id,
	                      @RequestParam("status") String status);

}
