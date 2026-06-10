package com.railflow.assetservice.service.implementation;



import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.railflow.assetservice.dto.CrewAssignmentRequest;
import com.railflow.assetservice.dto.CrewAssignmentResponse;
import com.railflow.assetservice.dto.TaskCreateRequest;
import com.railflow.assetservice.dto.UserResponse;
import com.railflow.assetservice.enums.CrewAssignmentStatus;
import com.railflow.assetservice.enums.NotificationEntityType;
import com.railflow.assetservice.enums.Role;
import com.railflow.assetservice.enums.UserStatus;
import com.railflow.assetservice.exception.EntityNotFoundException;
import com.railflow.assetservice.feign.OperationsClient;
import com.railflow.assetservice.feign.UserClient;
import com.railflow.assetservice.mapper.CrewAssignmentMapper;
import com.railflow.assetservice.model.CrewAssignment;
import com.railflow.assetservice.repository.CrewAssignmentRepository;
import com.railflow.assetservice.service.CrewAssignmentService;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class CrewAssignmentServiceImpl implements CrewAssignmentService {

	private final CrewAssignmentRepository crewAssignmentRepository;
	private final CrewAssignmentMapper crewAssignmentMapper;
	private final UserClient userClient;
	private final OperationsClient operationsClient;

	public CrewAssignmentServiceImpl(CrewAssignmentRepository crewAssignmentRepository,
			CrewAssignmentMapper crewAssignmentMapper, UserClient userClient, OperationsClient operationsClient) {
		this.crewAssignmentRepository = crewAssignmentRepository;
		this.crewAssignmentMapper = crewAssignmentMapper;
		this.userClient = userClient;
		this.operationsClient=operationsClient;
	}

	@Transactional
    public CrewAssignmentResponse assign(CrewAssignmentRequest req) {

        // One role per timetable.
        if (crewAssignmentRepository.existsByTimetableIdAndCrewRole(
                req.getTimetableId(), req.getCrewRole())) {
            throw new IllegalStateException(
                "Role " + req.getCrewRole() + " is already assigned for this timetable");
        }

        CrewAssignment assignment = crewAssignmentMapper.toEntity(req);
        assignment.setStatus(CrewAssignmentStatus.PENDING);     // explicit
        crewAssignmentRepository.save(assignment);

        // Create the confirmation task for the crew member.
        // Wrapped in try/catch so a downstream hiccup doesn't roll back the
        // assignment — the assignment is the source of truth.
        try {
            TaskCreateRequest taskReq = new TaskCreateRequest();
            taskReq.setAssignedTo(req.getUserId());
            taskReq.setDescription(
                "Confirm your assignment as " + req.getCrewRole()
                + " for timetable #" + req.getTimetableId());
            taskReq.setRelatedEntityType(NotificationEntityType.CREW_ASSIGNMENT);
            taskReq.setRelatedEntityId(assignment.getId());
            taskReq.setDueDate(LocalDateTime.now().plusHours(2));

            operationsClient.createTask(taskReq);
        } catch (Exception ex) {
            log.warn("Failed to create confirmation task for crew assignment #{}: {}",
                     assignment.getId(), ex.getMessage());
        }

        return crewAssignmentMapper.toDto(assignment);
    }


	@Transactional(readOnly = true)
	public List<CrewAssignmentResponse> getByTimetable(Long timetableId) {
		return crewAssignmentRepository.findByTimetableId(timetableId).stream().map(crewAssignmentMapper::toDto)
				.collect(Collectors.toList());
	}

	@Transactional
    public CrewAssignmentResponse confirm(Long id, String performedBy) {

        CrewAssignment assignment = crewAssignmentRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("CrewAssignment", id));

        if (assignment.getStatus() != CrewAssignmentStatus.PENDING) {
            throw new IllegalStateException(
                "Assignment #" + id + " is not PENDING (current: " + assignment.getStatus() + ")");
        }

        // Safety: only the assignee can confirm their own assignment.
        UserResponse user;
        try {
            user = userClient.findById(assignment.getUserId());
        } catch (Exception ex) {
            throw new IllegalStateException("Could not verify user identity");
        }
        if (user == null || !user.getEmail().equals(performedBy)) {
            throw new IllegalStateException(
                "You can only confirm assignments made to you");
        }

        // 1) Mark assignment ACKNOWLEDGED
        assignment.setStatus(CrewAssignmentStatus.ACKNOWLEDGED);
        crewAssignmentRepository.save(assignment);

        // 2) Flip user.status → ASSIGNED in auth-service
        try {
            userClient.updateUserStatus(assignment.getUserId(), "ASSIGNED");
        } catch (Exception ex) {
            log.warn("Failed to flip user #{} → ASSIGNED: {}",
                     assignment.getUserId(), ex.getMessage());
        }

        // 3) Close the confirmation task in operations-service
        try {
            operationsClient.completeTasksByRelatedEntity(
                NotificationEntityType.CREW_ASSIGNMENT, assignment.getId());
        } catch (Exception ex) {
            log.warn("Failed to close task for crew assignment #{}: {}",
                     assignment.getId(), ex.getMessage());
        }

        return crewAssignmentMapper.toDto(assignment);
    }

	@Transactional(readOnly = true)
	public List<UserResponse> getAvailableCrew() {
		// Cross-service: ask auth-service for users with any of these roles
		List<UserResponse> crews=userClient.findByRoleIn(
				List.of(Role.LOCOMOTIVE_ENGINEER, Role.MAINTENANCE_CREW));
		
		return crews.stream().filter(c->c.getStatus().equals(UserStatus.ACTIVE)).collect(Collectors.toList());
	}
	@Transactional(readOnly = true)
	public List<CrewAssignmentResponse> getMyAssignments(String performedBy) {

	    // performedBy is the JWT subject (= the user's email)
	    UserResponse user;
	    try {
	        user = userClient.findByEmail(performedBy);
	    } catch (Exception ex) {
	        log.warn("Could not look up user '{}' for getMyAssignments: {}",
	                 performedBy, ex.getMessage());
	        return List.of();
	    }
	    if (user == null) return List.of();

	    return crewAssignmentRepository.findByUserId(user.getId())
	            .stream()
	            .map(crewAssignmentMapper::toDto)
	            .collect(Collectors.toList());
	}
}
