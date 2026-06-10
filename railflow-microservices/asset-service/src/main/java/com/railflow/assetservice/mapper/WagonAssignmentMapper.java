package com.railflow.assetservice.mapper;

import org.springframework.stereotype.Component;

import com.railflow.assetservice.dto.BookingResponse;
import com.railflow.assetservice.dto.WagonAssignmentRequest;
import com.railflow.assetservice.dto.WagonAssignmentResponse;
import com.railflow.assetservice.enums.AssetAssignmentStatus;
import com.railflow.assetservice.exception.EntityNotFoundException;
import com.railflow.assetservice.feign.CargoClient;
import com.railflow.assetservice.model.Timetable;
import com.railflow.assetservice.model.Wagon;
import com.railflow.assetservice.model.WagonAssignment;
import com.railflow.assetservice.repository.TimetableRepository;
import com.railflow.assetservice.repository.WagonRepository;

@Component
public class WagonAssignmentMapper {

    private final WagonRepository wagonRepository;
    private final TimetableRepository timetableRepository;
    private final CargoClient cargoClient;

    public WagonAssignmentMapper(WagonRepository wagonRepository,
                                  TimetableRepository timetableRepository,
                                  CargoClient cargoClient) {
        this.wagonRepository = wagonRepository;
        this.timetableRepository = timetableRepository;
        this.cargoClient = cargoClient;
    }

    // request → entity
    public WagonAssignment toEntity(WagonAssignmentRequest req) {

        Timetable timetable = timetableRepository.findById(req.getTimetableId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Timetable", req.getTimetableId()));

        Wagon wagon = wagonRepository.findById(req.getWagonId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Wagon", req.getWagonId()));

        // Cross-service: fetch booking via Feign from cargo-service
        BookingResponse booking;
        try {
            booking = cargoClient.findBookingById(req.getBookingId());
        } catch (Exception ex) {
            throw new EntityNotFoundException("Booking", req.getBookingId());
        }
        if (booking == null) {
            throw new EntityNotFoundException("Booking", req.getBookingId());
        }

        // cargo type must match
        

        

        WagonAssignment assignment = new WagonAssignment();
        assignment.setTimetable(timetable);
        assignment.setWagon(wagon);
        assignment.setBookingId(booking.getId());
        
        return assignment;
    }

    // entity → response DTO
    public WagonAssignmentResponse toDto(WagonAssignment assignment) {
        WagonAssignmentResponse res = new WagonAssignmentResponse();
        res.setId(assignment.getId());
        res.setTimetableId(assignment.getTimetable().getId());
        res.setBookingId(assignment.getBookingId());
        res.setWagonId(assignment.getWagon().getId());
        res.setWagonSerialNumber(assignment.getWagon().getSerialNumber());
        res.setWagonType(assignment.getWagon().getType().name());
        res.setAssetAssignmentStatus(assignment.getAssetAssignmentStatus());
        return res;
    }
}
