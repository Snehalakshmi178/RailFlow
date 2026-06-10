package com.railflow.assetservice.mapper;

import org.springframework.stereotype.Component;

import com.railflow.assetservice.dto.CrewAssignmentRequest;
import com.railflow.assetservice.dto.CrewAssignmentResponse;
import com.railflow.assetservice.dto.UserResponse;
import com.railflow.assetservice.enums.CrewAssignmentStatus;
import com.railflow.assetservice.enums.TimetableStatus;
import com.railflow.assetservice.exception.EntityNotFoundException;
import com.railflow.assetservice.feign.UserClient;
import com.railflow.assetservice.model.CrewAssignment;
import com.railflow.assetservice.model.Timetable;
import com.railflow.assetservice.repository.TimetableRepository;

@Component
public class CrewAssignmentMapper {

    private final UserClient userClient;
    private final TimetableRepository timetableRepository;

    public CrewAssignmentMapper(UserClient userClient,
                                 TimetableRepository timetableRepository) {
        this.userClient = userClient;
        this.timetableRepository = timetableRepository;
    }

    // request → entity
    public CrewAssignment toEntity(CrewAssignmentRequest req) {

        Timetable timetable = timetableRepository.findById(req.getTimetableId())
                .orElseThrow(() -> new EntityNotFoundException("Timetable", req.getTimetableId()));

        // timetable must be PUBLISHED
        if (timetable.getStatus() != TimetableStatus.PUBLISHED) {
            throw new IllegalStateException(
                    "Timetable must be PUBLISHED before assigning crew");
        }

        // Cross-service: fetch user via Feign from auth-service
        UserResponse user;
        try {
            user = userClient.findById(req.getUserId());
        } catch (Exception ex) {
            throw new EntityNotFoundException("User", req.getUserId());
        }
        if (user == null) {
            throw new EntityNotFoundException("User", req.getUserId());
        }

        // user role must match crew role
        if (user.getRole() != req.getCrewRole()) {
            throw new IllegalStateException(
                    "User role " + user.getRole()
                    + " does not match crew role " + req.getCrewRole());
        }

        CrewAssignment assignment = new CrewAssignment();
        assignment.setTimetable(timetable);
        assignment.setUserId(user.getId());
        assignment.setCrewRole(req.getCrewRole());
        assignment.setStatus(CrewAssignmentStatus.PENDING);
        return assignment;
    }

    // entity → response DTO
    public CrewAssignmentResponse toDto(CrewAssignment assignment) {
        CrewAssignmentResponse res = new CrewAssignmentResponse();
        res.setId(assignment.getId());
        res.setTimetableId(assignment.getTimetable().getId());
        res.setUserId(assignment.getUserId());

        // Cross-service: fetch user name via Feign. Tolerate failures.
        try {
            UserResponse user = userClient.findById(assignment.getUserId());
            if (user != null) {
                res.setUserName(user.getName());
            }
        } catch (Exception ignored) {
            // auth-service may be unavailable; leave userName null
        }

        res.setCrewRole(assignment.getCrewRole());
        res.setStatus(assignment.getStatus());
        return res;
    }
}
