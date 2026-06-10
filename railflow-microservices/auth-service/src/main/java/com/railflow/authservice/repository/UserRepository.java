package com.railflow.authservice.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.railflow.authservice.enums.Role;
import com.railflow.authservice.enums.UserStatus;
import com.railflow.authservice.model.User;
@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    List<User> findByStatus(UserStatus status);
    boolean existsByEmail(String email);
    List<User> findByRoleIn(List<Role> roles);
    List<User> findByRole(Role role);
}
