package com.railflow.assetservice.dto;

import java.time.LocalDateTime;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@NoArgsConstructor
public class TimetableRequest {

    @NotNull
    private Long trainId;

    @NotNull
    @Future(message="Departure Time must be in the future")
    private LocalDateTime departureTime;

    @NotNull
    @Future(message="Arrival Time must be in the future")
    private LocalDateTime arrivalTime;

    @NotBlank(message="PathCode is required")
    private String pathCode;


    // ── Getters & Setters ────────────────────────────────────────

    



}
