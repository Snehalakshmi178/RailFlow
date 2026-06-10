package com.railflow.operationsservice.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.railflow.operationsservice.model.AuditLog;
@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
}
