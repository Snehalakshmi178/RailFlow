package com.railflow.assetservice.dto;

import java.time.LocalDateTime;
import java.util.List;

import com.railflow.assetservice.enums.TimetableStatus;
import com.railflow.assetservice.model.Locomotive;
import com.railflow.assetservice.model.Wagon;

import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@NoArgsConstructor
public class TimetableAssetsResponse {

    private Long timetableId;
    private Long trainId;
    private LocalDateTime departureTime;
    private LocalDateTime arrivalTime;
    private TimetableStatus status;
    private List<WagonDTO> wagons;
    private List<LocomotiveDTO> locomotives;

    

    // ── Getters & Setters ────────────────────────────────────────

    
}
