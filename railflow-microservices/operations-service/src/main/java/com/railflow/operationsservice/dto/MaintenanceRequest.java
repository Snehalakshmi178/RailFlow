package com.railflow.operationsservice.dto;

import java.time.LocalDate;

import com.railflow.operationsservice.enums.AssetType;
import com.railflow.operationsservice.enums.MaintenancePriority;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@AllArgsConstructor
@NoArgsConstructor
public class MaintenanceRequest {

    @NotNull
    private AssetType assetType;

    @NotNull
    private Long assetId;

    @NotBlank
    private String description;

    @NotNull
    private MaintenancePriority priority;

    private Long timetableId;
    private String assignedTo;
    private LocalDate scheduledDate;
    private String notes;

    // ── Getters & Setters ────────────────────────────────────────

    
}
