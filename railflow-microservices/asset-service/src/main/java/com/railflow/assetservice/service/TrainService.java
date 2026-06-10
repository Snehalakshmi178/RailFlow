package com.railflow.assetservice.service;

import java.util.List;

import com.railflow.assetservice.dto.TrainRequest;
import com.railflow.assetservice.dto.TrainResponse;
import com.railflow.assetservice.dto.TrainStatusRequest;

public interface TrainService {
    TrainResponse register(TrainRequest req, String performedBy);
    List<TrainResponse> getAll(String status);
    TrainResponse getById(Long id);
    TrainResponse update(Long id, TrainRequest req, String performedBy);
    TrainResponse changeStatus(Long id, TrainStatusRequest req, String performedBy);
}
