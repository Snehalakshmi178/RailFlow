package com.railflow.cargoservice.service;

import java.util.List;

import com.railflow.cargoservice.dto.AddBookingToManifestRequest;
import com.railflow.cargoservice.dto.ManifestBookingResponse;
import com.railflow.cargoservice.dto.ManifestRequest;
import com.railflow.cargoservice.dto.ManifestResponse;
import com.railflow.cargoservice.dto.ManifestStatusRequest;

public interface ManifestService {
    ManifestResponse create(ManifestRequest req, String createdBy);
    List<ManifestResponse> getAll();
    ManifestResponse getById(Long id);
    ManifestBookingResponse addBooking(Long manifestId, AddBookingToManifestRequest req);
    List<ManifestBookingResponse> getBookings(Long manifestId);
    List<ManifestResponse>getAllEligibleManifestForBooking(String origin,String destination);
    ManifestResponse updateStatus(Long id, ManifestStatusRequest req, String performedBy);
    public List<Long> getAllBookedBookingIds();
    
}
