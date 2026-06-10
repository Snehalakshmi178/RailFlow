package com.railflow.cargoservice.mapper;

import org.springframework.stereotype.Component;

import com.railflow.cargoservice.dto.AddBookingToManifestRequest;
import com.railflow.cargoservice.dto.ManifestBookingResponse;
import com.railflow.cargoservice.dto.ManifestRequest;
import com.railflow.cargoservice.dto.ManifestResponse;
import com.railflow.cargoservice.dto.TimetableInfo;
import com.railflow.cargoservice.enums.ManifestBookingStatus;
import com.railflow.cargoservice.enums.ManifestStatus;
import com.railflow.cargoservice.exception.EntityNotFoundException;
import com.railflow.cargoservice.feign.AssetClient;
import com.railflow.cargoservice.model.Booking;
import com.railflow.cargoservice.model.Manifest;
import com.railflow.cargoservice.model.ManifestBooking;
import com.railflow.cargoservice.repository.BookingRepository;
import com.railflow.cargoservice.repository.ManifestRepository;

@Component
public class ManifestMapper {

    private final ManifestRepository manifestRepository;
    private final BookingRepository bookingRepository;
    private final AssetClient assetClient;

    public ManifestMapper(AssetClient assetClient, ManifestRepository manifestRepository,
                          BookingRepository bookingRepository) {
        this.assetClient = assetClient;
        this.manifestRepository = manifestRepository;
        this.bookingRepository = bookingRepository;
    }

    // request → entity
    public Manifest toEntity(ManifestRequest req, String createdBy) {
        // Cross-service: verify timetable exists via Feign from asset-service
        TimetableInfo timetable;
        try {
            timetable = assetClient.findTimetableById(req.getTimetableId());
        } catch (Exception ex) {
            throw new EntityNotFoundException("Timetable", req.getTimetableId());
        }
        if (timetable == null) {
            throw new EntityNotFoundException("Timetable", req.getTimetableId());
        }

        Manifest manifest = new Manifest();
        manifest.setTimetableId(timetable.getId());
        manifest.setCreatedBy(createdBy);
        manifest.setStatus(ManifestStatus.DRAFT);
        return manifest;
    }
    public ManifestBooking toEntity1(Long manifestId, AddBookingToManifestRequest req) {
        Manifest manifest = manifestRepository.findById(manifestId)
                .orElseThrow(() -> new EntityNotFoundException("Manifest", manifestId));

        Booking booking = bookingRepository.findById(req.getBookingId())
                .orElseThrow(() -> new EntityNotFoundException("Booking", req.getBookingId()));

        ManifestBooking mb = new ManifestBooking();
        mb.setManifest(manifest);
        mb.setBooking(booking);
        mb.setManifestBookingStatus(ManifestBookingStatus.PENDING);
        return mb;
    }

    // manifest entity → response DTO
    public ManifestResponse toDto(Manifest manifest) {
        ManifestResponse res = new ManifestResponse();
        res.setId(manifest.getId());
        res.setTimetableId(manifest.getTimetableId());

        // Cross-service: enrich with timetable details via Feign. Tolerate failures.
        try {
            TimetableInfo timetable = assetClient.findTimetableById(manifest.getTimetableId());
            if (timetable != null) {
                res.setPathCode(timetable.getPathCode());
                res.setDepartureTime(timetable.getDepartureTime());
            }
        } catch (Exception ignored) {
            // leave pathCode/departureTime null
        }

        res.setCreatedBy(manifest.getCreatedBy());
        res.setCreatedAt(manifest.getCreatedAt());
        res.setStatus(manifest.getStatus());
        return res;
    }

    // manifest booking entity → response DTO
    public ManifestBookingResponse toBookingDto(ManifestBooking mb) {
        ManifestBookingResponse res = new ManifestBookingResponse();
        res.setId(mb.getId());
        res.setManifestId(mb.getManifest().getId());
        res.setBookingId(mb.getBooking().getId());
        res.setOrigin(mb.getBooking().getOrigin());
        res.setDestination(mb.getBooking().getDestination());
        res.setCargoType(mb.getBooking().getCargoType().name());
        res.setStatus(mb.getManifestBookingStatus());
        return res;
    }

}
