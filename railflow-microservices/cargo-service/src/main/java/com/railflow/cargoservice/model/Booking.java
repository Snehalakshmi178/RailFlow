package com.railflow.cargoservice.model;

import java.time.LocalDateTime;

import com.railflow.cargoservice.enums.BookingStatus;
import com.railflow.cargoservice.enums.CargoType;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "booking")
public class Booking {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	/**
	 * Cross-service reference to User in auth-service.
	 * Resolved via Feign (UserClient) when needed for display.
	 */
	@Column(name = "user_id", nullable = false)
	private Long userId;

	@Column(nullable = false)
	private String origin;

	@Column(nullable = false)
	private String destination;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private CargoType cargoType;

	@Column(nullable = false)
	private Double weightTon;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private BookingStatus status = BookingStatus.PENDING;

	private LocalDateTime createdAt;

	// ── Constructors ─────────────────────────────────────────────

	public Booking() {
	}

	@PrePersist
	public void prePersist() {
		this.createdAt = LocalDateTime.now();
	}

	// ── Getters & Setters ────────────────────────────────────────

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public Long getUserId() {
		return userId;
	}

	public void setUserId(Long userId) {
		this.userId = userId;
	}

	public String getOrigin() {
		return origin;
	}

	public void setOrigin(String origin) {
		this.origin = origin;
	}

	public String getDestination() {
		return destination;
	}

	public void setDestination(String destination) {
		this.destination = destination;
	}

	public Double getWeightTon() {
		return weightTon;
	}

	public void setWeightTon(Double weightTon) {
		this.weightTon = weightTon;
	}

	public BookingStatus getStatus() {
		return status;
	}

	public void setStatus(BookingStatus status) {
		this.status = status;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public void setCreatedAt(LocalDateTime createdAt) {
		this.createdAt = createdAt;
	}

	public CargoType getCargoType() {
		return cargoType;
	}

	public void setCargoType(CargoType cargoType) {
		this.cargoType = cargoType;
	}

	@Override
	public String toString() {
		return "Booking{id=" + id + ", origin='" + origin + "', destination='" + destination + "', status=" + status
				+ "}";
	}
}
