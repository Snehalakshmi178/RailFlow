package com.railflow.authservice.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.railflow.authservice.dto.UserResponse;
import com.railflow.authservice.enums.Role;
import com.railflow.authservice.enums.UserStatus;
import com.railflow.authservice.exception.EntityNotFoundException;
import com.railflow.authservice.mapper.UserMapper;
import com.railflow.authservice.model.User;
import com.railflow.authservice.repository.UserRepository;

/**
 * Cross-service endpoints invoked by sister services (asset, cargo, operations)
 * via Feign.
 *
 * <p>
 * These endpoints:
 * <ul>
 * <li>Are NOT user-facing. They live under {@code /internal/users} so they are
 * clearly separated from the admin-facing {@code /api/users}.</li>
 * <li>Return {@link UserResponse} projections (never the raw User entity). This
 * prevents accidental leaks of password hashes or other sensitive fields.</li>
 * <li>Are open to any authenticated principal — service-to-service Feign calls
 * run as whatever user originated the request, who may not be ADMIN. Defense in
 * depth: the gateway already validated the JWT before the request reached this
 * service.</li>
 * </ul>
 * </p>
 *
 * <p>
 * The corresponding Feign clients are in:
 * <ul>
 * <li>{@code asset-service}:
 * {@code com.railflow.assetservice.feign.UserClient}</li>
 * <li>{@code cargo-service}:
 * {@code com.railflow.cargoservice.feign.UserClient}</li>
 * <li>{@code operations-service}:
 * {@code com.railflow.operationsservice.feign.UserClient}</li>
 * </ul>
 * </p>
 */
@RestController
@RequestMapping("/internal/users")
public class UserInternalController {

	@Autowired
	private UserRepository userRepository;

	@Autowired
	private UserMapper userMapper;

	/**
	 * Lookup user by id — sister services use this to enrich foreign-key Long
	 * fields.
	 */
	@GetMapping("/{id}")
	public ResponseEntity<UserResponse> findById(@PathVariable Long id) {
		User user = userRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("User", id));
		return ResponseEntity.ok(userMapper.toDto(user));
	}

	/** Lookup user by email — used for principal resolution after JWT decode. */
	@GetMapping("/by-email")
	public ResponseEntity<UserResponse> findByEmail(@RequestParam("email") String email) {
		User user = userRepository.findByEmail(email)
				.orElseThrow(() -> new RuntimeException("User not found: " + email));
		return ResponseEntity.ok(userMapper.toDto(user));
	}

	/**
	 * All users with a specific role — used by PathConflictServiceImpl,
	 * TaskServiceImpl.
	 */
	@GetMapping("/by-role")
	public ResponseEntity<List<UserResponse>> findByRole(@RequestParam("role") Role role) {
		List<UserResponse> users = userRepository.findByRole(role).stream().map(userMapper::toDto)
				.collect(Collectors.toList());
		return ResponseEntity.ok(users);
	}

	/**
	 * All users matching any of the given roles — used by
	 * CrewAssignmentServiceImpl, PathConflictServiceImpl.
	 */
	@GetMapping("/by-roles")
	public ResponseEntity<List<UserResponse>> findByRoleIn(@RequestParam("roles") List<Role> roles) {
		List<UserResponse> users = userRepository.findByRoleIn(roles).stream().map(userMapper::toDto)
				.collect(Collectors.toList());
		return ResponseEntity.ok(users);
	}

	/**
	 * All users — used by TaskServiceImpl.markOverdueTasks (filters to admins
	 * client-side).
	 */
	@GetMapping
	public ResponseEntity<List<UserResponse>> findAll() {
		List<UserResponse> users = userRepository.findAll().stream().map(userMapper::toDto)
				.collect(Collectors.toList());
		return ResponseEntity.ok(users);
	}

	
	@PutMapping("/{id}/status")
	public ResponseEntity<Void> updateUserStatus(
	        @PathVariable Long id,
	        @RequestParam("status") UserStatus status) {

	    User u = userRepository.findById(id)
	            .orElseThrow(() -> new EntityNotFoundException("User", id));
	    u.setStatus(status);
	    userRepository.save(u);
	    return ResponseEntity.noContent().build();
	}
}
