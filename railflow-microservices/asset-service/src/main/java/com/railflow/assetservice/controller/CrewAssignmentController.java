package com.railflow.assetservice.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.railflow.assetservice.api.APIResponse;
import com.railflow.assetservice.dto.CrewAssignmentRequest;
import com.railflow.assetservice.dto.CrewAssignmentResponse;
import com.railflow.assetservice.dto.UserResponse;
import com.railflow.assetservice.service.CrewAssignmentService;

import jakarta.validation.Valid;

@RestController
public class CrewAssignmentController {

    private final CrewAssignmentService crewAssignmentService;

    public CrewAssignmentController(CrewAssignmentService crewAssignmentService) {
        this.crewAssignmentService = crewAssignmentService;
    }

    
    @GetMapping("/api/crew")
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER')")
    public ResponseEntity<APIResponse<List<UserResponse>>> getAvailableCrew() {

        return ResponseEntity.ok(
                APIResponse.success("Crew fetched successfully",
                        crewAssignmentService.getAvailableCrew()));
    }

    
    @PostMapping("/api/crew-assignments")
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER')")
    public ResponseEntity<APIResponse<CrewAssignmentResponse>> assign(
            @Valid @RequestBody CrewAssignmentRequest req) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(APIResponse.success("Crew assigned successfully",
                        crewAssignmentService.assign(req)));
    }

    
    @PutMapping("/api/crew-assignments/{id}/confirm")
    @PreAuthorize("hasAnyRole('LOCOMOTIVE_ENGINEER','MAINTENANCE_CREW','YARD_MANAGER')")
    public ResponseEntity<APIResponse<CrewAssignmentResponse>> confirm(
            @PathVariable Long id,
            Authentication auth) {

        
        return ResponseEntity.ok(
                APIResponse.success("Assignment confirmed successfully",
                        crewAssignmentService.confirm(id, auth.getName())));
    }
    @GetMapping("/api/crew-assignments/my")
    @PreAuthorize("hasAnyRole('LOCOMOTIVE_ENGINEER','MAINTENANCE_CREW','YARD_MANAGER')")
    public ResponseEntity<APIResponse<List<CrewAssignmentResponse>>> getMyAssignments(
            Authentication auth) {

        List<CrewAssignmentResponse> mine = crewAssignmentService.getMyAssignments(auth.getName());
        return ResponseEntity.ok(APIResponse.success("My assignments retrieved", mine));
    }
}