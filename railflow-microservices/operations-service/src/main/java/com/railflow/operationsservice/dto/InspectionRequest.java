package com.railflow.operationsservice.dto;

import java.time.LocalDate;

import com.railflow.operationsservice.enums.AssetType;
import com.railflow.operationsservice.enums.InspectionStatus;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@AllArgsConstructor
@NoArgsConstructor
public class InspectionRequest {

    private Long timetableId;

    @NotNull
    private AssetType assetType;

    @NotNull
    private Long assetId;

    @NotNull
    private LocalDate inspectionDate;

    @NotBlank
    private String inspectedBy;

    @NotNull
    private InspectionStatus result;

    private String remarks;

    // ── Getters & Setters ────────────────────────────────────────

    
}
