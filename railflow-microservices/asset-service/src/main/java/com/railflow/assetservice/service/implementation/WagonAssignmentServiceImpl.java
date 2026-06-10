package com.railflow.assetservice.service.implementation;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.railflow.assetservice.dto.BookingResponse;
import com.railflow.assetservice.dto.WagonAssignmentRequest;
import com.railflow.assetservice.dto.WagonAssignmentResponse;
import com.railflow.assetservice.dto.WagonAvailableResponse;
import com.railflow.assetservice.dto.YardSlotInfo;
import com.railflow.assetservice.enums.AssetAssignmentStatus;
import com.railflow.assetservice.enums.AssetOperationalStatus;
import com.railflow.assetservice.enums.AssetType;
import com.railflow.assetservice.enums.BookingStatus;
import com.railflow.assetservice.enums.ManifestBookingStatus;
import com.railflow.assetservice.exception.BookingAlreadyFoundException;
import com.railflow.assetservice.exception.EntityNotFoundException;
import com.railflow.assetservice.feign.CargoClient;
import com.railflow.assetservice.feign.OperationsClient;
import com.railflow.assetservice.mapper.WagonAssignmentMapper;
import com.railflow.assetservice.model.Wagon;
import com.railflow.assetservice.model.WagonAssignment;
import com.railflow.assetservice.repository.WagonAssignmentRepository;
import com.railflow.assetservice.repository.WagonRepository;
import com.railflow.assetservice.service.WagonAssignmentService;

import jakarta.transaction.Transactional;

@Service
public class WagonAssignmentServiceImpl implements WagonAssignmentService {

	@Autowired
	private WagonAssignmentRepository wagonAssignmentRepository;

	@Autowired
	private WagonAssignmentMapper wagonAssignmentMapper;

	@Autowired
	private WagonRepository wagonRepository;

	@Autowired
	private CargoClient cargoClient;

	@Autowired
	private OperationsClient operationsClient;
	


	@Transactional
	public WagonAssignmentResponse assign(WagonAssignmentRequest req) {
		if (wagonAssignmentRepository.existsByBookingIdAndAssetAssignmentStatusIn(req.getBookingId(), List.of(
				AssetAssignmentStatus.PENDING, AssetAssignmentStatus.CONFIRMED, AssetAssignmentStatus.IN_TRANSIT))) {
			throw new BookingAlreadyFoundException("Booking " + req.getBookingId() + " is already assigned to a wagon");
		}
		Wagon wagon = wagonRepository.findById(req.getWagonId())
				.orElseThrow(() -> new EntityNotFoundException("Wagon with id" + req.getWagonId() + " is not found"));
        
		// Cross-service: fetch booking via Feign from cargo-service
		BookingResponse booking;
		try {
			booking = cargoClient.findBookingById(req.getBookingId());
		} catch (Exception ex) {
			throw new EntityNotFoundException("Booking id" + req.getBookingId() + "is not found");
		}
		if (booking == null) {
			throw new EntityNotFoundException("Booking id" + req.getBookingId() + "is not found");
		}

		if (wagon.getCapacityTon() < booking.getWeightTon()) {
			throw new IllegalStateException("Wagon capacity " + wagon.getCapacityTon() + " ton is insufficient "
					+ "for booking weight " + booking.getWeightTon() + " ton");
		}
		if (!wagon.getType().getAllowedCargoTypes().contains(booking.getCargoType())) {
            throw new IllegalStateException(
                    "Wagon does not support cargo type "
                    + booking.getCargoType()
                    + ". Allowed: " + wagon.getType().getAllowedCargoTypes());
        }
		WagonAssignment wagonAssignment = wagonAssignmentMapper.toEntity(req);
		wagonAssignment.setAssetAssignmentStatus(AssetAssignmentStatus.CONFIRMED);
		wagonAssignmentRepository.save(wagonAssignment);
		
		wagon.setStatus(AssetOperationalStatus.ASSIGNED);
		wagonRepository.save(wagon);
		
		cargoClient.updateStatus(req.getBookingId(), BookingStatus.valueOf("ASSIGNED"));
		cargoClient.updateManifestBookingStatus(req.getTimetableId(),req.getBookingId(), ManifestBookingStatus.valueOf("CONFIRMED"));

		return wagonAssignmentMapper.toDto(wagonAssignment);
	}

	@Override
	public List<WagonAvailableResponse> getMatchingWagonsforBooking(Long bookingId) {
		// Cross-service: fetch booking via Feign from cargo-service
		BookingResponse booking;
		try {
			booking = cargoClient.findBookingById(bookingId);
		} catch (Exception ex) {
			throw new EntityNotFoundException("Booking with id" + bookingId + " is not found");
		}
		if (booking == null) {
			throw new EntityNotFoundException("Booking with id" + bookingId + " is not found");
		}

		List<Long> assignedWagon = wagonAssignmentRepository
				.findByAssetAssignmentStatusIn(List.of(AssetAssignmentStatus.IN_TRANSIT, AssetAssignmentStatus.PENDING,
						AssetAssignmentStatus.CONFIRMED))
				.stream().map(x -> x.getWagon().getId()).collect(Collectors.toList());

		final BookingResponse bookingFinal = booking;
		return wagonRepository.findAll().stream().filter(x -> !assignedWagon.contains(x.getId()))
				.filter(x -> x.getType().getAllowedCargoTypes().contains(bookingFinal.getCargoType())).
				map(x -> {
					// Cross-service: lookup yard slot via Feign from operations-service
					Optional<YardSlotInfo> slot;
					try {
						slot = operationsClient.findSlotByAsset(AssetType.WAGON, x.getId());
					} catch (Exception ex) {
						slot = Optional.empty();
					}

					Long yardId = slot.map(YardSlotInfo::getYardId).orElse(null);
					Long slotId     = slot.map(YardSlotInfo::getSlotId).orElse(null);

					return new WagonAvailableResponse(x.getId(), x.getSerialNumber(), x.getType(), yardId, slotId);

				}).collect(Collectors.toList());

	}
}
