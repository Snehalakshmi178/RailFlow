package com.railflow.authservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.railflow.authservice.model.AuditLog;
@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
}
