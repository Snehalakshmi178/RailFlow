package com.railflow.cargoservice.service.implementation;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.railflow.cargoservice.dto.BookingRequest;
import com.railflow.cargoservice.dto.BookingResponse;
import com.railflow.cargoservice.enums.BookingStatus;
import com.railflow.cargoservice.exception.EntityNotFoundException;
import com.railflow.cargoservice.mapper.BookingMapper;
import com.railflow.cargoservice.model.Booking;
import com.railflow.cargoservice.repository.BookingRepository;
import com.railflow.cargoservice.security.AuditService;
import com.railflow.cargoservice.service.BookingService;

import jakarta.transaction.Transactional;

@Service
public class BookingServiceImpl implements BookingService {

	@Autowired
	private BookingRepository bookingRepository;
	@Autowired
	private AuditService auditService;

	@Autowired
	private BookingMapper bookingMapper;

	@Transactional
	public BookingResponse create(BookingRequest req, String performedBy) {

		Booking booking = bookingMapper.toEntity(req, performedBy);

		bookingRepository.save(booking);

		auditService.log("CREATE_BOOKING", "Booking", booking.getId().toString(), performedBy,
				"Booking created: " + booking.getOrigin() + " → " + booking.getDestination());

		return bookingMapper.toDto(booking);
	}
	@Transactional
	public List<BookingResponse> getByUserId(Long id) {
		return bookingRepository.findByUserId(id).stream().map(bookingMapper::toDto).collect(Collectors.toList());
	}
	@Transactional
	public List<BookingResponse> getConfirmedBooking() {
		return bookingRepository.findByStatus(BookingStatus.CONFIRMED).stream().map(bookingMapper::toDto).collect(Collectors.toList());
	}
	@Transactional
	public BookingResponse getById(Long id) {
		Booking booking = bookingRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Booking", id));

		BookingResponse bookingResponse = bookingMapper.toDto(booking);
		return bookingResponse;

	}

	@Transactional
	public BookingResponse update(Long id, BookingRequest req, String perfomedBy) {
		Booking booking = bookingRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Booking", id));

		if (booking.getStatus() != BookingStatus.PENDING) {
			throw new IllegalStateException(
					"Only PENDING bookings can be updated. " + "Current status: " + booking.getStatus());
		}
		bookingMapper.toUpdate(booking, req);
		bookingRepository.save(booking);


		return bookingMapper.toDto(booking);
	}

	@Transactional
	public BookingResponse changeStatus(Long id, BookingStatus newStatus) {
		Booking booking = bookingRepository.findById(id).orElseThrow(() -> new EntityNotFoundException("Booking", id));

		BookingStatus currentStatus = booking.getStatus();

		// validate transition
		validateStatusTransition(currentStatus, newStatus);

		booking.setStatus(newStatus);
		bookingRepository.save(booking);

		return bookingMapper.toDto(booking);

	}


	private void validateStatusTransition(BookingStatus current, BookingStatus next) {

		boolean allowed = switch (current) {
		case PENDING -> next == BookingStatus.CONFIRMED || next == BookingStatus.CANCELLED;
		case CONFIRMED -> next == BookingStatus.ASSIGNED || next == BookingStatus.CANCELLED;
		case ASSIGNED -> next == BookingStatus.IN_TRANSIT || next == BookingStatus.CANCELLED;
		case IN_TRANSIT -> next == BookingStatus.COMPLETED;
		case COMPLETED, CANCELLED -> false;
		};

		if (!allowed) {
			throw new IllegalStateException("Invalid status transition from " + current + " to " + next);
		}
	}
	@Transactional
	public List<BookingResponse> getAll(String status) {

	    List<Booking> bookings;

	    if (status == null || status.isBlank()) {
	        // no filter — return everything
	        bookings = bookingRepository.findAll();
	    } else {
	        // filter by status (case-insensitive); reject unknown values with a clean 400
	        BookingStatus parsed;
	        try {
	            parsed = BookingStatus.valueOf(status.trim().toUpperCase());
	        } catch (IllegalArgumentException ex) {
	            throw new IllegalArgumentException(
	                "Invalid status '" + status + "'. Allowed: " +
	                "PENDING, CONFIRMED, ASSIGNED, IN_TRANSIT, CANCELLED, COMPLETED");
	        }
	        bookings = bookingRepository.findByStatus(parsed);
	    }

	    return bookings.stream()
	                   .map(bookingMapper::toDto)
	                   .collect(Collectors.toList());
	}
}
