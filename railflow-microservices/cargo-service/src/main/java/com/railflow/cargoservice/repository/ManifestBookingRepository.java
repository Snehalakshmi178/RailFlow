package com.railflow.cargoservice.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.railflow.cargoservice.model.ManifestBooking;

@Repository
public interface ManifestBookingRepository
        extends JpaRepository<ManifestBooking, Long> {

    List<ManifestBooking> findByManifestId(Long manifestId);

    boolean existsByManifestIdAndBookingId(Long manifestId, Long bookingId);
    
    Optional<ManifestBooking> findByManifest_TimetableIdAndBookingId(Long timetableId, Long bookingId);
    
    @Query("select mb.booking.id from ManifestBooking mb")
    List<Long> findAllBookingIds();
    
}