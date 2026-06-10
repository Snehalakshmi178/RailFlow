package com.railflow.cargoservice.mapper;

import org.springframework.stereotype.Component;

import com.railflow.cargoservice.dto.BookingRequest;
import com.railflow.cargoservice.dto.BookingResponse;
import com.railflow.cargoservice.dto.UserResponse;
import com.railflow.cargoservice.enums.BookingStatus;
import com.railflow.cargoservice.exception.EntityNotFoundException;
import com.railflow.cargoservice.feign.UserClient;
import com.railflow.cargoservice.model.Booking;

@Component
public class BookingMapper {

	private final UserClient userClient;

    public BookingMapper(UserClient userClient) {
        this.userClient = userClient;
    }

	public Booking toEntity(BookingRequest req, String email) {

		// Cross-service: fetch user via Feign from auth-service
		UserResponse user;
		try {
		    user = userClient.findByEmail(email);
		} catch (Exception ex) {
		    throw new EntityNotFoundException("User", 101L);
		}
		if (user == null) {
		    throw new EntityNotFoundException("User", 101L);
		}

        Booking booking = new Booking();
        booking.setUserId(user.getId());
        booking.setOrigin(req.getOrigin());
        booking.setDestination(req.getDestination());
        booking.setCargoType(req.getCargoType());
        booking.setWeightTon(req.getWeightTon());
        booking.setStatus(BookingStatus.PENDING);
        return booking;
	}

	public BookingResponse toDto(Booking booking) {
		BookingResponse res = new BookingResponse();
        res.setId(booking.getId());
        res.setOrigin(booking.getOrigin());
        res.setDestination(booking.getDestination());
        res.setCargoType(booking.getCargoType().name());
        res.setWeightTon(booking.getWeightTon());
        res.setStatus(booking.getStatus().name());
        res.setCreatedAt(booking.getCreatedAt());
        res.setUserId(booking.getUserId());

        // Cross-service: fetch user name via Feign. Tolerate auth-service unavailability.
        try {
            UserResponse user = userClient.findById(booking.getUserId());
            if (user != null) {
                res.setUserName(user.getName());
            }
        } catch (Exception ignored) {
            // leave userName null
        }

        return res;
	}
	// update existing entity from request
	// userId not needed — user cannot change on update
	public Booking toUpdate(Booking existing, BookingRequest req) {
	    existing.setOrigin(req.getOrigin());
	    existing.setDestination(req.getDestination());
	    existing.setCargoType(req.getCargoType());
	    existing.setWeightTon(req.getWeightTon());
	    return existing;
	}

}
