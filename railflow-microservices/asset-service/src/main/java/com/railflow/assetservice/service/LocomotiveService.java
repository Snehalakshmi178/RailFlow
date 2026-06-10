package com.railflow.assetservice.service;

import java.util.List;

import com.railflow.assetservice.dto.LocomotiveRequest;
import com.railflow.assetservice.dto.LocomotiveResponse;
import com.railflow.assetservice.dto.LocomotiveStatusRequest;

public interface LocomotiveService {
    LocomotiveResponse register(LocomotiveRequest req, String performedBy);
    List<LocomotiveResponse> getAll(String status);
    LocomotiveResponse getById(Long id);
    LocomotiveResponse update(Long id, LocomotiveRequest req, String performedBy);
    LocomotiveResponse changeStatus(Long id, LocomotiveStatusRequest req, String performedBy);
}
