package com.railflow.assetservice.service.implementation;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.railflow.assetservice.dto.LocomotiveAssignmentRequest;
import com.railflow.assetservice.dto.LocomotiveAssignmentResponse;
import com.railflow.assetservice.enums.AssetAssignmentStatus;
import com.railflow.assetservice.enums.AssetOperationalStatus;
import com.railflow.assetservice.enums.TimetableStatus;
import com.railflow.assetservice.exception.EntityNotFoundException;
import com.railflow.assetservice.mapper.LocomotiveAssignmentMapper;
import com.railflow.assetservice.model.LocomotiveAssignment;
import com.railflow.assetservice.repository.LocomotiveAssignmentRepository;
import com.railflow.assetservice.repository.TimetableRepository;
import com.railflow.assetservice.service.LocomotiveAssignmentService;

@Service
public class LocomotiveAssignmentServiceImpl implements LocomotiveAssignmentService {

    private final LocomotiveAssignmentRepository locomotiveAssignmentRepository;
    private final LocomotiveAssignmentMapper locomotiveAssignmentMapper;
    private final TimetableRepository timetableRepository;

    public LocomotiveAssignmentServiceImpl(
            LocomotiveAssignmentRepository locomotiveAssignmentRepository,
            LocomotiveAssignmentMapper locomotiveAssignmentMapper,
            TimetableRepository timetableRepository) {
        this.locomotiveAssignmentRepository = locomotiveAssignmentRepository;
        this.locomotiveAssignmentMapper = locomotiveAssignmentMapper;
        this.timetableRepository = timetableRepository;
    }

    @Transactional
    public LocomotiveAssignmentResponse assign(LocomotiveAssignmentRequest req) {

        
        timetableRepository.findById(req.getTimetableId())
                .filter(t -> t.getStatus() == TimetableStatus.PUBLISHED)
                .orElseThrow(() -> new IllegalStateException(
                        "Timetable must be PUBLISHED before assigning locomotive"));

        // one locomotive per timetable
        if (locomotiveAssignmentRepository.existsByTimetableId(
                req.getTimetableId())) {
            throw new IllegalStateException(
                    "Timetable " + req.getTimetableId()
                    + " already has a locomotive assigned");
        }
        
        

        
        LocomotiveAssignment assignment =
                locomotiveAssignmentMapper.toEntity(req);

        // locomotive must be available
        if (assignment.getLocomotive().getStatus()
                != AssetOperationalStatus.AVAILABLE) {
            throw new IllegalStateException(
                    "Locomotive is not available. Status: "
                    + assignment.getLocomotive().getStatus());
        }
        assignment.setStatus(AssetAssignmentStatus.CONFIRMED);
        

        locomotiveAssignmentRepository.save(assignment);
        assignment.getLocomotive().setStatus(AssetOperationalStatus.ASSIGNED);
        return locomotiveAssignmentMapper.toDto(assignment);
    }
}
