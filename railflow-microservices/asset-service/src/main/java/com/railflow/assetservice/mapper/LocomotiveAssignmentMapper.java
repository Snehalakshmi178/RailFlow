package com.railflow.assetservice.mapper;

import org.springframework.stereotype.Component;

import com.railflow.assetservice.dto.LocomotiveAssignmentRequest;
import com.railflow.assetservice.dto.LocomotiveAssignmentResponse;
import com.railflow.assetservice.enums.AssetAssignmentStatus;
import com.railflow.assetservice.exception.EntityNotFoundException;
import com.railflow.assetservice.model.Locomotive;
import com.railflow.assetservice.model.LocomotiveAssignment;
import com.railflow.assetservice.model.Timetable;
import com.railflow.assetservice.repository.LocomotiveRepository;
import com.railflow.assetservice.repository.TimetableRepository;

@Component
public class LocomotiveAssignmentMapper {

    private final LocomotiveRepository locomotiveRepository;
    private final TimetableRepository timetableRepository;

    public LocomotiveAssignmentMapper(
            LocomotiveRepository locomotiveRepository,
            TimetableRepository timetableRepository) {
        this.locomotiveRepository = locomotiveRepository;
        this.timetableRepository = timetableRepository;
    }

    // request → entity
    public LocomotiveAssignment toEntity(LocomotiveAssignmentRequest req) {

        Timetable timetable = timetableRepository.findById(req.getTimetableId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Timetable", req.getTimetableId()));

        Locomotive locomotive = locomotiveRepository.findById(req.getLocomotiveId())
                .orElseThrow(() -> new EntityNotFoundException(
                        "Locomotive", req.getLocomotiveId()));

        LocomotiveAssignment assignment = new LocomotiveAssignment();
        assignment.setTimetable(timetable);
        assignment.setLocomotive(locomotive);
        
        return assignment;
    }

    // entity → response DTO
    public LocomotiveAssignmentResponse toDto(LocomotiveAssignment assignment) {
        LocomotiveAssignmentResponse res = new LocomotiveAssignmentResponse();
        res.setId(assignment.getId());
        res.setTimetableId(assignment.getTimetable().getId());
        res.setLocomotiveId(assignment.getLocomotive().getId());
        res.setLocomotiveModel(assignment.getLocomotive().getModel());
        res.setSerialNumber(assignment.getLocomotive().getSerialNumber());
        res.setStatus(assignment.getStatus());
        return res;
    }
}