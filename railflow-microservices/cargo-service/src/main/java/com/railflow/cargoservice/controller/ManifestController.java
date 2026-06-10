package com.railflow.cargoservice.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.railflow.cargoservice.api.APIResponse;
import com.railflow.cargoservice.dto.AddBookingToManifestRequest;
import com.railflow.cargoservice.dto.ManifestBookingResponse;
import com.railflow.cargoservice.dto.ManifestRequest;
import com.railflow.cargoservice.dto.ManifestResponse;
import com.railflow.cargoservice.dto.ManifestStatusRequest;
import com.railflow.cargoservice.service.ManifestService;

import io.swagger.v3.oas.models.responses.ApiResponse;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/manifests")
public class ManifestController {

    private final ManifestService manifestService;

    public ManifestController(ManifestService manifestService) {
        this.manifestService = manifestService;
    }

   
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER')")
    public ResponseEntity<APIResponse<ManifestResponse>> create(
            @Valid @RequestBody ManifestRequest req,
            Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(APIResponse.success("Manifest created successfully",
                        manifestService.create(req, auth.getName())));
    }

  
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER','AUDITOR','BILLING')")
    public ResponseEntity<APIResponse<List<ManifestResponse>>> getAll() {
        return ResponseEntity.ok(
                APIResponse.success("Manifests fetched successfully",
                        manifestService.getAll()));
    }

    // GET /api/manifests/{id}
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER','AUDITOR','BILLING','FREIGHT_FORWARDER')")
    public ResponseEntity<APIResponse<ManifestResponse>> getById(
            @PathVariable Long id) {
        return ResponseEntity.ok(
                APIResponse.success("Manifest fetched successfully",
                        manifestService.getById(id)));
    }

    // POST /api/manifests/{id}/bookings
    @PostMapping("/{id}/bookings")
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER')")
    public ResponseEntity<APIResponse<ManifestBookingResponse>> addBooking(
            @PathVariable Long id,
            @Valid @RequestBody AddBookingToManifestRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(APIResponse.success("Booking added to manifest successfully",
                        manifestService.addBooking(id, req)));
    }

    // GET /api/manifests/{id}/bookings
    @GetMapping("/{id}/bookings")
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER','AUDITOR','FREIGHT_FORWARDER')")
    public ResponseEntity<APIResponse<List<ManifestBookingResponse>>> getBookings(
            @PathVariable Long id) {
        return ResponseEntity.ok(
                APIResponse.success("Manifest bookings fetched successfully",
                        manifestService.getBookings(id)));
    }
    
    @GetMapping("/eligible")
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER')")
    public ResponseEntity<APIResponse<List<ManifestResponse>>> getEligible(
            @RequestParam("origin") String origin,
            @RequestParam("destination") String destination) {
        return ResponseEntity.ok(
                APIResponse.success("Eligible manifests fetched",
                        manifestService.getAllEligibleManifestForBooking(origin, destination)));
    }
    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER')")
    public ResponseEntity<APIResponse<ManifestResponse>> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody ManifestStatusRequest req,
            Authentication auth) {

        return ResponseEntity.ok(APIResponse.success(
            "Manifest status updated successfully",
            manifestService.updateStatus(id, req, auth.getName())));
    }
    /** GET /api/manifests/booked-booking-ids
     *  Returns every bookingId currently linked to ANY manifest (DRAFT/PUBLISHED/ARCHIVED).
     *  Used by the frontend to disable "Find eligible manifests" for already-added bookings.
     */
    @GetMapping("/booked-booking-ids")
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER')")
    public ResponseEntity<APIResponse<List<Long>>> getBookedBookingIds() {
        return ResponseEntity.ok(APIResponse.success("Retrieved Successfully",manifestService.getAllBookedBookingIds()));
    }
    
}