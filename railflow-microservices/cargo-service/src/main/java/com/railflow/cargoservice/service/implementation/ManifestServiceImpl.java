package com.railflow.cargoservice.service.implementation;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.railflow.cargoservice.dto.AddBookingToManifestRequest;
import com.railflow.cargoservice.dto.ManifestBookingResponse;
import com.railflow.cargoservice.dto.ManifestRequest;
import com.railflow.cargoservice.dto.ManifestResponse;
import com.railflow.cargoservice.dto.ManifestStatusRequest;
import com.railflow.cargoservice.dto.TimetableInfo;
import com.railflow.cargoservice.dto.TrainInfo;
import com.railflow.cargoservice.enums.BookingStatus;
import com.railflow.cargoservice.enums.ManifestStatus;
import com.railflow.cargoservice.enums.TimetableStatus;
import com.railflow.cargoservice.exception.EntityNotFoundException;
import com.railflow.cargoservice.feign.AssetClient;
import com.railflow.cargoservice.mapper.ManifestMapper;
import com.railflow.cargoservice.model.Booking;
import com.railflow.cargoservice.model.Manifest;
import com.railflow.cargoservice.model.ManifestBooking;
import com.railflow.cargoservice.repository.BookingRepository;
import com.railflow.cargoservice.repository.ManifestBookingRepository;
import com.railflow.cargoservice.repository.ManifestRepository;
import com.railflow.cargoservice.service.ManifestService;

@Service
public class ManifestServiceImpl implements ManifestService {

	private final ManifestRepository manifestRepository;
	private final ManifestBookingRepository manifestBookingRepository;
	private final BookingRepository bookingRepository;
	private final AssetClient assetClient;
	private final ManifestMapper manifestMapper;

	public ManifestServiceImpl(ManifestRepository manifestRepository,
			ManifestBookingRepository manifestBookingRepository, BookingRepository bookingRepository,
			AssetClient assetClient, ManifestMapper manifestMapper) {
		this.manifestRepository = manifestRepository;
		this.manifestBookingRepository = manifestBookingRepository;
		this.bookingRepository = bookingRepository;
		this.assetClient = assetClient;
		this.manifestMapper = manifestMapper;
	}

	@Transactional
	public ManifestResponse create(ManifestRequest req, String createdBy) {

		// Cross-service: timetable must exist AND be PUBLISHED. Fetch via Feign.
		TimetableInfo timetable;
		try {
			timetable = assetClient.findTimetableById(req.getTimetableId());
		} catch (Exception ex) {
			timetable = null;
		}
		if (timetable == null || timetable.getStatus() != TimetableStatus.PUBLISHED) {
			throw new IllegalStateException("Timetable must be PUBLISHED to create a manifest");
		}

		// one manifest per timetable
		if (manifestRepository.existsByTimetableId(req.getTimetableId())) {
			throw new IllegalStateException("Manifest already exists for timetable " + req.getTimetableId());
		}

		Manifest manifest = manifestMapper.toEntity(req, createdBy);
		manifestRepository.save(manifest);
		return manifestMapper.toDto(manifest);
	}

	@Transactional(readOnly = true)
	public List<ManifestResponse> getAll() {
		return manifestRepository.findAll().stream().map(manifestMapper::toDto).collect(Collectors.toList());
	}

	@Transactional(readOnly = true)
	public ManifestResponse getById(Long id) {
		Manifest manifest = manifestRepository.findById(id)
				.orElseThrow(() -> new EntityNotFoundException("Manifest", id));
		return manifestMapper.toDto(manifest);
	}

	@Transactional
	public ManifestBookingResponse addBooking(Long manifestId, AddBookingToManifestRequest req) {

		// manifest must be DRAFT
		Manifest manifest = manifestRepository.findById(manifestId)
				.orElseThrow(() -> new EntityNotFoundException("Manifest", manifestId));
		Booking booking = bookingRepository.findById(req.getBookingId())
				.orElseThrow(() -> new EntityNotFoundException("Booking not found", req.getBookingId()));
		TimetableInfo timetable = assetClient.findTimetableById(manifest.getTimetableId());
		TrainInfo train = assetClient.findTrainById(timetable.getTrainId());
		System.out.println("Train"+train.getOrigin()+" "+train.getDestination());
		System.out.println("Booking"+booking.getOrigin()+" "+booking.getDestination());
		if (!train.getOrigin().trim().equalsIgnoreCase(booking.getOrigin()) || !train.getDestination().trim().equalsIgnoreCase(booking.getDestination())) {
			throw new IllegalStateException("Origin and Destination doesn't match with manifest");
		}
			if (manifest.getStatus() != ManifestStatus.DRAFT) {
				throw new IllegalStateException("Cannot add bookings to manifest in status: " + manifest.getStatus());
			}

		// booking must be CONFIRMED
		

		if (booking.getStatus() != BookingStatus.CONFIRMED) {
			throw new IllegalStateException(
					"Booking must be CONFIRMED before adding to manifest. " + "Current status: " + booking.getStatus());
		}

		// booking must not already be in this manifest
		if (manifestBookingRepository.existsByManifestIdAndBookingId(manifestId, req.getBookingId())) {
			throw new IllegalStateException("Booking " + req.getBookingId() + " is already in this manifest");
		}

		// create and save manifest booking
		ManifestBooking mb = manifestMapper.toEntity1(manifestId, req);
		manifestBookingRepository.save(mb);

		return manifestMapper.toBookingDto(mb);
	}

	@Transactional(readOnly = true)
	// enhances performance by skips dirty checking, tells Spring that i will only
	// read data and won't update
	public List<ManifestBookingResponse> getBookings(Long manifestId) {

		manifestRepository.findById(manifestId).orElseThrow(() -> new EntityNotFoundException("Manifest", manifestId));

		return manifestBookingRepository.findByManifestId(manifestId).stream().map(manifestMapper::toBookingDto)
				.collect(Collectors.toList());
	}

	@Override
	public List<ManifestResponse> getAllEligibleManifestForBooking(String origin, String destination) {
		List<TimetableInfo> timetables;
		try {
			timetables = assetClient.findPublishedByRoute(origin, destination);
		} catch (Exception ex) {
			// Asset-service unavailable — return empty list rather than crash the page
			return List.of();
		}
		if (timetables.isEmpty()) {
			return List.of();
		}
		List<Long> ids = timetables.stream().map(w -> w.getId()).collect(Collectors.toList());

		//only draft manifest can add bookings
		return manifestRepository.findByTimetableIdInAndStatus(ids, ManifestStatus.DRAFT).stream()
				.map(manifestMapper::toDto).collect(Collectors.toList());
	}
	// ManifestServiceImpl.java
	
	@Transactional
	public ManifestResponse updateStatus(Long id, ManifestStatusRequest req, String performedBy) {

	    Manifest manifest = manifestRepository.findById(id)
	            .orElseThrow(() -> new EntityNotFoundException("Manifest", id));

	    ManifestStatus from = manifest.getStatus();
	    ManifestStatus to   = req.getStatus();

	    validateTransition(from, to);

	    manifest.setStatus(to);
	    manifestRepository.save(manifest);

	    

	    return manifestMapper.toDto(manifest);
	}

	/**
	 * Manifest state machine:
	 *   DRAFT     → PUBLISHED
	 *   PUBLISHED → ARCHIVED
	 *   ARCHIVED  → terminal
	 */
	private void validateTransition(ManifestStatus from, ManifestStatus to) {
	    if (from == to) {
	        throw new IllegalStateException("Manifest is already " + to);
	    }
	    boolean allowed = switch (from) {
	        case DRAFT     -> to == ManifestStatus.PUBLISHED;
	        case PUBLISHED -> to == ManifestStatus.ARCHIVED;
	        case ARCHIVED  -> false;
	    };
	    if (!allowed) {
	        throw new IllegalStateException(
	            "Invalid manifest transition: " + from + " → " + to
	            + ". Allowed: DRAFT→PUBLISHED, PUBLISHED→ARCHIVED.");
	    }
	}
	@Override
	public List<Long> getAllBookedBookingIds() {
	    return manifestBookingRepository.findAllBookingIds();
	}

}
