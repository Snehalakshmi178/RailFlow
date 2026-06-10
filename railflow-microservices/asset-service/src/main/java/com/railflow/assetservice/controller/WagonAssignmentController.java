package com.railflow.assetservice.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.railflow.assetservice.api.APIResponse;
import com.railflow.assetservice.dto.WagonAssignmentRequest;
import com.railflow.assetservice.dto.WagonAssignmentResponse;
import com.railflow.assetservice.dto.WagonAvailableResponse;
import com.railflow.assetservice.service.WagonAssignmentService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/wagon-assignments")
public class WagonAssignmentController {
	
	@Autowired
	private WagonAssignmentService wagonAssignmentService;
	
	@PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER')")
    public ResponseEntity<APIResponse<WagonAssignmentResponse>> assign(
            @Valid @RequestBody WagonAssignmentRequest req) {

        WagonAssignmentResponse res = wagonAssignmentService.assign(req);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(APIResponse.success("Wagon assigned successfully", res));
    }
	@GetMapping("/available-wagons/{bookingId}")
	@PreAuthorize("hasAnyRole('ADMIN','DISPATCHER')")
	public ResponseEntity<APIResponse<List<WagonAvailableResponse>>>getMatchingWagonsforBooking(@PathVariable("bookingId") Long bookingId){
		List<WagonAvailableResponse> res=wagonAssignmentService.getMatchingWagonsforBooking(bookingId);
		return ResponseEntity.ok(APIResponse.success("Matching wagon retrieved successfully",res));
	}
	

}
