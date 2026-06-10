package com.railflow.assetservice.service;

import java.util.List;

import com.railflow.assetservice.dto.WagonAssignmentRequest;
import com.railflow.assetservice.dto.WagonAssignmentResponse;
import com.railflow.assetservice.dto.WagonAvailableResponse;

public interface WagonAssignmentService {
    WagonAssignmentResponse assign(WagonAssignmentRequest req);
    List<WagonAvailableResponse> getMatchingWagonsforBooking(Long bookingId);
}
