package com.railflow.operationsservice.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.railflow.operationsservice.model.Yard;
@Repository
public interface YardRepository extends JpaRepository<Yard, Long> {
    boolean existsByName(String name);
    Optional<Yard> findByName(String name);
}
