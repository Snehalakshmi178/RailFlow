package com.railflow.cargoservice.dto;

import java.time.LocalDateTime;

import com.railflow.cargoservice.enums.TimetableStatus;

/**
 * Lightweight projection of asset-service's Timetable for cargo-service
 * to read pathCode, times, and status (used in ManifestServiceImpl and
 * ManifestMapper).
 */
public class TimetableInfo {

    private Long id;
    private Long trainId;
    private LocalDateTime departureTime;
    private LocalDateTime arrivalTime;
    private String pathCode;
    private TimetableStatus status;

    public TimetableInfo() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getTrainId() { return trainId; }
    public void setTrainId(Long trainId) { this.trainId = trainId; }

    public LocalDateTime getDepartureTime() { return departureTime; }
    public void setDepartureTime(LocalDateTime departureTime) { this.departureTime = departureTime; }

    public LocalDateTime getArrivalTime() { return arrivalTime; }
    public void setArrivalTime(LocalDateTime arrivalTime) { this.arrivalTime = arrivalTime; }

    public String getPathCode() { return pathCode; }
    public void setPathCode(String pathCode) { this.pathCode = pathCode; }

    public TimetableStatus getStatus() { return status; }
    public void setStatus(TimetableStatus status) { this.status = status; }
}
