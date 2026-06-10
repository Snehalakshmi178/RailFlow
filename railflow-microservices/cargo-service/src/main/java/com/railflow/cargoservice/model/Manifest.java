package com.railflow.cargoservice.model;

import java.time.LocalDateTime;

import com.railflow.cargoservice.enums.ManifestStatus;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "manifest")
public class Manifest {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	/**
	 * Cross-service reference to Timetable in asset-service.
	 * Resolved via Feign (AssetClient) when needed for display.
	 */
	@Column(name = "timetable_id", nullable = false, unique = true)
	private Long timetableId;

	@Column(nullable = false)
	private String createdBy;

	@Column(nullable = false, updatable = false)
	private LocalDateTime createdAt;

	@Enumerated(EnumType.STRING)
	@Column(nullable = false)
	private ManifestStatus status = ManifestStatus.DRAFT;

	@PrePersist
	public void prePersist() {
		this.createdAt = LocalDateTime.now();
	}

	public Manifest() {
	}

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public Long getTimetableId() {
		return timetableId;
	}

	public void setTimetableId(Long timetableId) {
		this.timetableId = timetableId;
	}

	public String getCreatedBy() {
		return createdBy;
	}

	public void setCreatedBy(String createdBy) {
		this.createdBy = createdBy;
	}

	public LocalDateTime getCreatedAt() {
		return createdAt;
	}

	public ManifestStatus getStatus() {
		return status;
	}

	public void setStatus(ManifestStatus status) {
		this.status = status;
	}

	@Override
	public String toString() {
		return "Manifest{id=" + id + ", status=" + status + ", createdBy='" + createdBy + "'}";
	}
}