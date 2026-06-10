package com.railflow.cargoservice.service;

import java.util.List;

import com.railflow.cargoservice.dto.BookingRequest;
import com.railflow.cargoservice.dto.BookingResponse;
import com.railflow.cargoservice.enums.BookingStatus;

public interface BookingService {
    BookingResponse create(BookingRequest req, String performedBy);
    List<BookingResponse> getByUserId(Long id);
    List<BookingResponse> getConfirmedBooking();
    BookingResponse getById(Long id);
    BookingResponse update(Long id, BookingRequest req, String perfomedBy);
    BookingResponse changeStatus(Long id, BookingStatus newStatus);
    List<BookingResponse> getAll(String status);
}
