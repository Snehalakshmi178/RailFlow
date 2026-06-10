package com.railflow.assetservice.feign;

import java.util.List;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.railflow.assetservice.dto.BookingResponse;
import com.railflow.assetservice.enums.BookingStatus;
import com.railflow.assetservice.enums.ManifestBookingStatus;

/**
 * Feign client for cargo-service.
 *
 * <p>Replaces direct {@code BookingRepository} / {@code ManifestRepository} /
 * {@code ManifestBookingRepository} calls that the monolith made from
 * asset-service code (WagonAssignmentServiceImpl, TimetableServiceImpl).</p>
 */
@FeignClient(name = "cargo-service")
public interface CargoClient {

    @GetMapping("/internal/bookings/{id}")
    BookingResponse findBookingById(@PathVariable("id") Long id);

    /**
     * Update the status of all manifest-bookings linked to a given timetable.
     * Triggered by asset-service when a Timetable transitions state.
     */
    @PutMapping("/internal/manifest-bookings/by-timetable/{timetableId}/status")
    void updateManifestBookingStatusesByTimetable(
            @PathVariable("timetableId") Long timetableId,
            @RequestParam("status") ManifestBookingStatus status);

    /** List the booking IDs in the manifest for a given timetable. */
    @GetMapping("/internal/manifests/by-timetable/{timetableId}/booking-ids")
    List<Long> findBookingIdsForTimetable(@PathVariable("timetableId") Long timetableId);
    
    @PutMapping("/internal/api/bookings/{id}/status")
    void updateStatus(@PathVariable("id") Long id,@RequestParam("newStatus") BookingStatus status);
    
    @PutMapping("/internal/manifest-bookings/by-timetable-and-booking/status")
    void updateManifestBookingStatus(@RequestParam("timetableId") Long timetableId,
                                    @RequestParam("bookingId") Long bookingId,
                                    @RequestParam("status") ManifestBookingStatus status);
}
