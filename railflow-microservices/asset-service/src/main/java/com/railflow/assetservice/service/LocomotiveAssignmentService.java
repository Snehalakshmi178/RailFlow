package com.railflow.assetservice.service;

import com.railflow.assetservice.dto.LocomotiveAssignmentRequest;
import com.railflow.assetservice.dto.LocomotiveAssignmentResponse;

public interface LocomotiveAssignmentService {
    LocomotiveAssignmentResponse assign(LocomotiveAssignmentRequest req);
}
