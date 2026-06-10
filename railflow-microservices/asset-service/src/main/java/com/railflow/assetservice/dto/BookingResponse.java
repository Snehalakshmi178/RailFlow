package com.railflow.assetservice.dto;

import java.time.LocalDateTime;

import com.railflow.assetservice.enums.BookingStatus;
import com.railflow.assetservice.enums.CargoType;

/**
 * Subset of cargo-service's BookingResponse needed by asset-service code
 * (notably WagonAssignmentServiceImpl's getAvailableWagons which reads
 * {@link #getCargoType()} to filter wagons).
 */
public class BookingResponse {

    private Long id;
    private Long userId;
    private String origin;
    private String destination;
    private CargoType cargoType;
    private Double weightTon;
    private BookingStatus status;
    private LocalDateTime createdAt;

    public BookingResponse() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getOrigin() { return origin; }
    public void setOrigin(String origin) { this.origin = origin; }

    public String getDestination() { return destination; }
    public void setDestination(String destination) { this.destination = destination; }

    public CargoType getCargoType() { return cargoType; }
    public void setCargoType(CargoType cargoType) { this.cargoType = cargoType; }

    public Double getWeightTon() { return weightTon; }
    public void setWeightTon(Double weightTon) { this.weightTon = weightTon; }

    public BookingStatus getStatus() { return status; }
    public void setStatus(BookingStatus status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
