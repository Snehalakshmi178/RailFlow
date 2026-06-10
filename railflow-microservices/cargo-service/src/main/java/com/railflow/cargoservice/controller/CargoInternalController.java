package com.railflow.cargoservice.controller;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.railflow.cargoservice.api.APIResponse;
import com.railflow.cargoservice.dto.BookingResponse;
import com.railflow.cargoservice.enums.BookingStatus;
import com.railflow.cargoservice.enums.ManifestBookingStatus;
import com.railflow.cargoservice.model.Manifest;
import com.railflow.cargoservice.model.ManifestBooking;
import com.railflow.cargoservice.repository.ManifestBookingRepository;
import com.railflow.cargoservice.repository.ManifestRepository;
import com.railflow.cargoservice.service.BookingService;

import jakarta.validation.Valid;

/**
 * Cross-service endpoints invoked by asset-service via Feign.
 *
 * <p>These endpoints are not user-facing — they are the cargo-service half
 * of the contract documented in asset-service's CargoClient interface.</p>
 */
@RestController
@RequestMapping("/internal")
public class CargoInternalController {

    @Autowired
    private ManifestRepository manifestRepository;

    @Autowired
    private ManifestBookingRepository manifestBookingRepository;

    @Autowired
    private com.railflow.cargoservice.repository.BookingRepository bookingRepository;

    @Autowired
    private com.railflow.cargoservice.mapper.BookingMapper bookingMapper;
    
    @Autowired
    private BookingService bookingService;

    /**
     * Lookup a booking by id — used by asset-service to verify booking exists
     * and read cargoType/weightTon for wagon-matching.
     *
     * <p>Mirrors the body of BookingServiceImpl.getById but lives at /internal
     * so it's reachable without JWT (sister services don't propagate the
     * caller's Authorization header).</p>
     */
    @GetMapping("/bookings/{id}")
    public ResponseEntity<com.railflow.cargoservice.dto.BookingResponse> findBookingById(
            @PathVariable Long id) {
        com.railflow.cargoservice.model.Booking booking = bookingRepository.findById(id)
                .orElse(null);
        if (booking == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(bookingMapper.toDto(booking));
    }

    /**
     * Update the status of every ManifestBooking attached to the manifest of a
     * given timetable.
     *
     * <p>Equivalent of the monolith's TimetableServiceImpl.updateManifestBookingStatuses
     * (which is now executed here, on the owning side).</p>
     */
    @PutMapping("/manifest-bookings/by-timetable/{timetableId}/status")
    public ResponseEntity<Void> updateManifestBookingStatusesByTimetable(
            @PathVariable Long timetableId,
            @RequestParam ManifestBookingStatus status) {

        Manifest manifest = manifestRepository.findByTimetableId(timetableId);
        if (manifest == null) {
            return ResponseEntity.notFound().build();
        }
        List<ManifestBooking> bookings = manifestBookingRepository.findByManifestId(manifest.getId());
        for (ManifestBooking mb : bookings) {
            mb.setManifestBookingStatus(status);
            manifestBookingRepository.save(mb);
        }
        return ResponseEntity.noContent().build();
    }

    /**
     * Return the booking IDs in the manifest for a given timetable.
     */
    @GetMapping("/manifests/by-timetable/{timetableId}/booking-ids")
    public ResponseEntity<List<Long>> findBookingIdsForTimetable(@PathVariable Long timetableId) {
        Manifest manifest = manifestRepository.findByTimetableId(timetableId);
        if (manifest == null) {
            return ResponseEntity.ok(List.of());
        }
        List<Long> ids = manifestBookingRepository.findByManifestId(manifest.getId()).stream()
                .map(mb -> mb.getBooking().getId())
                .collect(Collectors.toList());
        return ResponseEntity.ok(ids);
    }
    /**
     * Update the status of a single ManifestBooking link, identified by its
     * parent timetable + booking pair.
     *
     * <p>Called by asset-service.WagonAssignmentServiceImpl when a wagon
     * assignment promotes the link from PENDING to CONFIRMED (or to
     * REJECTED / CANCELED if the flow ever needs that).</p>
     *
     * <p>Returns 404 if either the manifest for the timetable doesn't exist,
     * or the booking isn't linked to that manifest. 204 on success.</p>
     */
    @PutMapping("/manifest-bookings/by-timetable-and-booking/status")
    public ResponseEntity<Void> updateManifestBookingStatusByTimetableAndBooking(
            @RequestParam("timetableId") Long timetableId,
            @RequestParam("bookingId")   Long bookingId,
            @RequestParam("status")      ManifestBookingStatus status) {

        Manifest manifest = manifestRepository.findByTimetableId(timetableId);
        if (manifest == null) {
            return ResponseEntity.notFound().build();
        }

        ManifestBooking link = manifestBookingRepository
                .findByManifestId(manifest.getId()).stream()
                .filter(mb -> mb.getBooking() != null
                           && bookingId.equals(mb.getBooking().getId()))
                .findFirst()
                .orElse(null);

        if (link == null) {
            return ResponseEntity.notFound().build();
        }

        link.setManifestBookingStatus(status);
        manifestBookingRepository.save(link);
        return ResponseEntity.noContent().build();
    }
    @PutMapping("/api/bookings/{id}/status")
    public ResponseEntity<APIResponse<BookingResponse>> changeStatus(@PathVariable Long id,
                                                        @Valid @RequestParam BookingStatus newStatus
                                                    ) {
        BookingResponse res=bookingService.changeStatus(id,newStatus);
        return ResponseEntity.ok(APIResponse.success("Status Updated",res));
    }
}
