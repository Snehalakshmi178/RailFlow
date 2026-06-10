package com.railflow.assetservice.service.implementation;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import com.railflow.assetservice.dto.LocomotiveDTO;
import com.railflow.assetservice.dto.PageResponse;
import com.railflow.assetservice.dto.TimetableAssetsResponse;
import com.railflow.assetservice.dto.TimetableRequest;
import com.railflow.assetservice.dto.TimetableResponse;
import com.railflow.assetservice.dto.TimetableStatusRequest;
import com.railflow.assetservice.dto.TimetableUpdateRequest;
import com.railflow.assetservice.dto.WagonDTO;
import com.railflow.assetservice.dto.YardSlotInfo;
import com.railflow.assetservice.enums.AssetType;
import com.railflow.assetservice.enums.ManifestBookingStatus;
import com.railflow.assetservice.enums.TimetableStatus;
import com.railflow.assetservice.enums.TrainStatus;
import com.railflow.assetservice.exception.EntityNotFoundException;
import com.railflow.assetservice.exception.InvalidTimeRangeException;
import com.railflow.assetservice.feign.CargoClient;
import com.railflow.assetservice.feign.OperationsClient;
import com.railflow.assetservice.mapper.TimetableMapper;
import com.railflow.assetservice.model.LocomotiveAssignment;
import com.railflow.assetservice.model.Timetable;
import com.railflow.assetservice.model.WagonAssignment;
import com.railflow.assetservice.repository.LocomotiveAssignmentRepository;
import com.railflow.assetservice.repository.LocomotiveRepository;
import com.railflow.assetservice.repository.TimetableRepository;
import com.railflow.assetservice.repository.TrainRepository;
import com.railflow.assetservice.repository.WagonAssignmentRepository;
import com.railflow.assetservice.repository.WagonRepository;
import com.railflow.assetservice.security.AuditService;
import com.railflow.assetservice.service.PathConflictService;
import com.railflow.assetservice.service.TimetableService;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import jakarta.transaction.Transactional;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class TimetableServiceImpl implements TimetableService {

	@Autowired
	private TimetableRepository timetableRepository;
	@Autowired
	private WagonRepository wagonRepository;
	@Autowired
	private LocomotiveRepository locomotiveRepository;
	@Autowired
	private AuditService auditService;

	@Autowired
	private PathConflictService pathConflictService;

	@Autowired
	private TrainRepository trainRepository;

	@Autowired
	private TimetableMapper timetableMapper;

	@Autowired
	private WagonAssignmentRepository wagonAssignmentRepository;

	@Autowired
	private LocomotiveAssignmentRepository locomotiveAssignmentRepository;

	@Autowired
	private OperationsClient operationsClient;

	@Autowired
	private CargoClient cargoClient;
	
	@Autowired 
	@Lazy private TimetableServiceImpl self;

	@Transactional
	public TimetableResponse create(TimetableRequest req, String perfomedBy) {

		if (!req.getDepartureTime().isBefore(req.getArrivalTime())) {
			throw new InvalidTimeRangeException(req.getDepartureTime(), req.getArrivalTime());
		}
		if(req.getDepartureTime().isBefore(LocalDateTime.now()) && req.getArrivalTime().isBefore(LocalDateTime.now())) {
			throw new InvalidTimeRangeException("Departure time cannot be in the past and Arrival time cannot be in the past");
		}
		if (req.getDepartureTime().isBefore(LocalDateTime.now())) {
		    throw new InvalidTimeRangeException("Departure time cannot be in the past.");
		}
		if (req.getArrivalTime().isBefore(LocalDateTime.now())) {
		    throw new InvalidTimeRangeException("Arrival time cannot be in the past.");
		}

		Timetable timetable = timetableMapper.toEntity(req);

		if (timetable.getTrain().getStatus() != TrainStatus.ACTIVE) {
			throw new IllegalStateException("Train is not active. Current status: " + timetable.getTrain().getStatus());
		}
		timetableRepository.save(timetable);

		

		pathConflictService.detect(timetable);

		return timetableMapper.toDto(timetable);
	}

	@Transactional
	public List<TimetableResponse> getAll(String status) {
		List<Timetable> timetables;
		if (status != null && !status.isBlank()) {
			TimetableStatus timetableStatus;
			try {
				timetableStatus = TimetableStatus.valueOf(status.toUpperCase());
			} catch (IllegalArgumentException e) {
				throw new IllegalArgumentException("Invalid status: " + status + ". Allowed values: "
						+ java.util.Arrays.toString(TimetableStatus.values()));
			}

			timetables = timetableRepository.findByStatus(timetableStatus);

		} else {
			timetables = timetableRepository.findAll();
		}
		return timetables.stream().map(timetableMapper::toDto).collect(Collectors.toList());
	}

	@Transactional
	public TimetableAssetsResponse getAssets(Long id) {

		Timetable timetable = timetableRepository.findById(id) 
				.orElseThrow(() -> new EntityNotFoundException("Timetable", id));

		List<WagonDTO> wagons = wagonAssignmentRepository.findByTimetableId(id)
				.stream().map(WagonAssignment::getWagon) // fetches																																															// wagonId
				.map(w -> { // block lambda - used when there is a multiple statements and require return
							// statement
					// Cross-service: lookup yard slot via Feign from operations-service
					Optional<YardSlotInfo> slot;
					try {
						slot = self.findSlotByAsset(AssetType.WAGON, w.getId());
					} catch (Exception ex) {
						slot = Optional.empty();
					}
					Long yardId = null;
					Long slotId = null;
					String trackNumber = "";
					int position = 0;
					if (slot.isPresent()) {

						yardId = slot.map(s -> s.getYardId())
								.orElseThrow(() -> new EntityNotFoundException("Yard id not present")); // detailed yard																									
						slotId = slot.map(YardSlotInfo::getSlotId).orElse(null);
						trackNumber = slot.map(s -> s.getTrackNumber()).orElse("Wagon not present in any yard slot");
						position = slot.map(s -> s.getPosition()).orElse(0);
					}
					return new WagonDTO(w.getId(), w.getSerialNumber(), w.getType(), yardId, slotId, trackNumber,
							position);
				}).collect(Collectors.toList());

		List<LocomotiveDTO> locomotives = locomotiveAssignmentRepository.findByTimetableId(id).stream()
				.map(LocomotiveAssignment::getLocomotive).map(l -> {
					// Cross-service: lookup yard slot via Feign from operations-service
					Optional<YardSlotInfo> slot;
					try {
						slot = self.findSlotByAsset(AssetType.LOCOMOTIVE, l.getId());
					} catch (Exception ex) {
						slot = Optional.empty();
					}
					Long yardId = null;
					Long slotId = null;
					String trackNumber = "";
					int position = 0;
					if (slot.isPresent()) {

						yardId = slot.map(s -> s.getYardId())
								.orElseThrow(() -> new EntityNotFoundException("Yard id not present")); // detailed yard
						slotId = slot.map(YardSlotInfo::getSlotId).orElse(null);
						trackNumber = slot.map(s -> s.getTrackNumber()).orElse("Wagon not present in any yard slot");
						position = slot.map(s -> s.getPosition()).orElse(0);

					}
					return new LocomotiveDTO(l.getId(), l.getSerialNumber(), l.getModel(), yardId, slotId, trackNumber,
							position);
				}).collect(Collectors.toList());

		TimetableAssetsResponse response = new TimetableAssetsResponse();
		response.setTimetableId(timetable.getId());
		response.setTrainId(timetable.getTrain().getId());
		response.setDepartureTime(timetable.getDepartureTime());
		response.setArrivalTime(timetable.getArrivalTime());
		response.setWagons(wagons);
		response.setLocomotives(locomotives);

		return response;
	}

	@Transactional
	public TimetableResponse update(Long id, TimetableUpdateRequest req, String performedBy) {
		Timetable timetable = timetableRepository.findById(id)
				.orElseThrow(() -> new EntityNotFoundException("Timetable", id));

		// ON_HOLD & DRAFT Timetable can only updated
		if (timetable.getStatus() != TimetableStatus.DRAFT && timetable.getStatus() != TimetableStatus.ON_HOLD) {
			throw new IllegalStateException("Cannot update timetable in status: " + timetable.getStatus());
		}

		if (!req.getDepartureTime().isBefore(req.getArrivalTime())) {
			throw new InvalidTimeRangeException(req.getDepartureTime(), req.getArrivalTime());
		}

		timetableMapper.toUpdate(timetable, req);

		timetableRepository.save(timetable);

		

		return timetableMapper.toDto(timetable);
	}

	@Transactional
	public TimetableResponse updateStatus(Long id, TimetableStatusRequest req, String performedBy) {

		Timetable timetable = timetableRepository.findById(id)
				.orElseThrow(() -> new EntityNotFoundException("Timetable", id));

		TimetableStatus currentStatus = timetable.getStatus();
		TimetableStatus newStatus = req.getStatus();

		// validate allowed transitions
		validateStatusTransition(currentStatus, newStatus, id);

		timetable.setStatus(newStatus);
		timetableRepository.save(timetable);

		updateManifestBookingStatuses(timetable, newStatus);

		

		return timetableMapper.toDto(timetable);
	}

	// ── Allowed Status Transitions ────────────────────────────────────────────
	//
	// DRAFT → PUBLISHED, CANCELLED
	// PUBLISHED → CANCELLED
	// CANCELLED → (terminal — no transitions allowed)
	public void updateManifestBookingStatuses(Timetable timetable, TimetableStatus timetableStatus) {
	    ManifestBookingStatus newStatus;

	    switch (timetableStatus) {
	        case IN_DEPARTED:
	            newStatus = ManifestBookingStatus.CONFIRMED;
	            break;
	        case CANCELLED:
	            newStatus = ManifestBookingStatus.CANCELED;
	            break;
	        default:
	            newStatus = null;
	            break;
	    }

	    if (newStatus == null)
	        return;

	    try {
	        self.pushManifestBookingStatus(timetable.getId(), newStatus);
	    } catch (Exception ignored) {

	    }
	}


	private void validateStatusTransition(TimetableStatus current, TimetableStatus next, Long id) {
	    boolean allowed;
	    //checks if next follows correct transition pattern
	    switch (current) {
	        case DRAFT:
	            allowed = next == TimetableStatus.PUBLISHED || next == TimetableStatus.CANCELLED;
	            break;
	        case PUBLISHED:
	            allowed = next == TimetableStatus.CANCELLED;
	            break;
	        case CANCELLED:
	            allowed = false;
	            break;
	        default:
	            allowed = false;
	            break;
	    }

	    if (!allowed) {
	        throw new IllegalStateException(
	            "Timetable #" + id + " cannot transition from " + current + " to " + next
	        );
	    }
	}

	public PageResponse<TimetableResponse> getAllByPageAndSort(int page, int size, String sortBy) {

		Sort sort = Sort.by(sortBy).ascending();
		Pageable pageable = PageRequest.of(page, size, sort);

		Page<Timetable> timetablePage = timetableRepository.findAll(pageable);
		return PageResponse.from(timetablePage.map(timetableMapper::toDto));
	}

	@Override
	public List<TimetableResponse> findPublishedByRoute(String origin, String destination) {
		
		if (origin == null || destination == null) return List.of();
		return timetableRepository
				.findByTrain_OriginIgnoreCaseAndTrain_DestinationIgnoreCaseAndStatus(origin.trim(), destination.trim(), TimetableStatus.PUBLISHED).stream()
				.map(w -> timetableMapper.toDto(w)).collect(Collectors.toList());

	}

	@CircuitBreaker(name = "operationsService", fallbackMethod = "fallbackFindSlotByAsset")
	public Optional<YardSlotInfo> findSlotByAsset(AssetType type, Long assetId) {
		return operationsClient.findSlotByAsset(type, assetId);
	}

	public Optional<YardSlotInfo> fallbackFindSlotByAsset(AssetType type, Long assetId, Throwable t) {
		log.warn("operations-service unavailable for slot lookup ({}#{}): {}", type, assetId, t.getMessage());
		return Optional.empty();

	}

	@CircuitBreaker(name = "cargoService", fallbackMethod = "fallbackPushManifestBookingStatus")
	public void pushManifestBookingStatus(Long timetableId, ManifestBookingStatus status) {
		cargoClient.updateManifestBookingStatusesByTimetable(timetableId, status);
	}

	public void fallbackPushManifestBookingStatus(Long timetableId, ManifestBookingStatus status, Throwable t) {
		log.warn("cargo-service unavailable; manifest-booking status update skipped " + "for timetable {} -> {}: {}",
				timetableId, status, t.getMessage());
	}
}
