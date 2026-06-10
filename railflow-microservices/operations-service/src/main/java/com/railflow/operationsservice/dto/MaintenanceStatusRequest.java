package com.railflow.operationsservice.dto;

import com.railflow.operationsservice.enums.MaintenanceStatus;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
@Data
@AllArgsConstructor
public class MaintenanceStatusRequest {

    @NotNull
    private MaintenanceStatus status;

    private String notes;

    // ── Getters & Setters ────────────────────────────────────────

    
}
