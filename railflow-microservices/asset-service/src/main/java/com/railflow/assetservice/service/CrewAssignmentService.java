package com.railflow.assetservice.service;

import java.util.List;

import com.railflow.assetservice.dto.CrewAssignmentRequest;
import com.railflow.assetservice.dto.CrewAssignmentResponse;
import com.railflow.assetservice.dto.UserResponse;

public interface CrewAssignmentService {
    CrewAssignmentResponse assign(CrewAssignmentRequest req);
    List<CrewAssignmentResponse> getByTimetable(Long timetableId);
    CrewAssignmentResponse confirm(Long assignmentId, String email);
    List<UserResponse> getAvailableCrew();
    List<CrewAssignmentResponse> getMyAssignments(String performedBy);
}
