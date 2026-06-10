package com.railflow.cargoservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.railflow.cargoservice.model.AuditLog;
@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
}
