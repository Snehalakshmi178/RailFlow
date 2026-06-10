package com.railflow.assetservice.security;


import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.railflow.assetservice.model.AuditLog;
import com.railflow.assetservice.repository.AuditLogRepository;

import java.util.List;

@Service
public class AuditService {

    @Autowired
    private AuditLogRepository auditLogRepository;

    public void log(String action, String entityType, String entityId, String performedBy, String details) {
        AuditLog log = new AuditLog(action, entityType, entityId, performedBy, details);
        auditLogRepository.save(log);
    }

    public List<AuditLog> getAllLogs() {
        return auditLogRepository.findAll();
    }
}
