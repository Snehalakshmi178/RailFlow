package com.railflow.assetservice.model;

import com.railflow.assetservice.enums.AssetAssignmentStatus;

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
@Table(name="wagon_assignment")
public class WagonAssignment {

	@Id
	@GeneratedValue(strategy=GenerationType.IDENTITY)
	private Long id;
	
	@ManyToOne(fetch=FetchType.LAZY)
	@JoinColumn(name="timetable_id")
	private Timetable timetable;
	
	/**
	 * Cross-service reference to Booking in cargo-service.
	 * Resolved via Feign (CargoClient) when needed.
	 */
	@Column(name="booking_id")
	private Long bookingId;
	
	@ManyToOne(fetch=FetchType.LAZY)
	@JoinColumn(name="wagon_id")
	private Wagon wagon;
	
	@Enumerated(EnumType.STRING)
	@Column(nullable=false)
	private AssetAssignmentStatus assetAssignmentStatus=AssetAssignmentStatus.PENDING; //PENDING,CONFIRMED,IN_TRANSIT, COMPLETED, CANCELED

	public Long getId() {
		return id;
	}

	public void setId(Long id) {
		this.id = id;
	}

	public Timetable getTimetable() {
		return timetable;
	}

	public void setTimetable(Timetable timetable) {
		this.timetable = timetable;
	}

	public Long getBookingId() {
		return bookingId;
	}

	public void setBookingId(Long bookingId) {
		this.bookingId = bookingId;
	}

	public Wagon getWagon() {
		return wagon;
	}

	public void setWagon(Wagon wagon) {
		this.wagon = wagon;
	}

	public AssetAssignmentStatus getAssetAssignmentStatus() {
		return assetAssignmentStatus;
	}

	public void setAssetAssignmentStatus(AssetAssignmentStatus assetAssignmentStatus) {
		this.assetAssignmentStatus = assetAssignmentStatus;
	}

	public WagonAssignment(Long id, Timetable timetable, Long bookingId, Wagon wagon,
			AssetAssignmentStatus assetAssignmentStatus) {
		super();
		this.id = id;
		this.timetable = timetable;
		this.bookingId = bookingId;
		this.wagon = wagon;
		this.assetAssignmentStatus = assetAssignmentStatus;
	}

	@Override
	public String toString() {
		return "WagonAssignment [id=" + id + ", timetable=" + timetable + ", bookingId=" + bookingId + ", wagon=" + wagon
				+ ", assetAssignmentStatus=" + assetAssignmentStatus + "]";
	}

	public WagonAssignment() {
		super();
		// TODO Auto-generated constructor stub
	}
	
	
	
	
	
	
}
