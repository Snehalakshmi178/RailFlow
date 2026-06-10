package com.railflow.assetservice.model;

import java.time.LocalDateTime;

import com.railflow.assetservice.enums.AssetAssignmentStatus;
import com.railflow.assetservice.enums.CrewAssignmentStatus;
import com.railflow.assetservice.enums.Role;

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
import jakarta.persistence.Table;

@Entity
@Table(name = "crew_assignment")
public class CrewAssignment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "timetable_id", nullable = false)
    private Timetable timetable;

    /**
     * Cross-service reference to User in auth-service.
     * Resolved via Feign (UserClient) when needed for display.
     */
    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Enumerated(EnumType.STRING)
    @Column(name = "crew_role", nullable = false)
    private Role crewRole;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CrewAssignmentStatus status = CrewAssignmentStatus.PENDING;

    public CrewAssignment() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Timetable getTimetable() { return timetable; }
    public void setTimetable(Timetable timetable) { this.timetable = timetable; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Role getCrewRole() { return crewRole; }
    public void setCrewRole(Role crewRole) { this.crewRole = crewRole; }

	public CrewAssignmentStatus getStatus() {
		return status;
	}

	public void setStatus(CrewAssignmentStatus status) {
		this.status = status;
	}

    
}