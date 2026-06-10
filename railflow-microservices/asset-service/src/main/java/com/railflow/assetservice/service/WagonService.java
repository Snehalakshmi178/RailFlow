package com.railflow.assetservice.service;

import java.util.List;

import com.railflow.assetservice.dto.WagonRequest;
import com.railflow.assetservice.dto.WagonResponse;
import com.railflow.assetservice.dto.WagonStatusRequest;

public interface WagonService {
    WagonResponse register(WagonRequest req, String performedBy);
    List<WagonResponse> getAll(String type, String status);
    WagonResponse getById(Long id);
    WagonResponse update(Long id, WagonRequest req, String performedBy);
    WagonResponse changeStatus(Long id, WagonStatusRequest req, String performedBy);
}
