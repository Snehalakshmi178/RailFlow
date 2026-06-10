package com.railflow.operationsservice.service;

import java.util.List;

import com.railflow.operationsservice.dto.InspectionRequest;
import com.railflow.operationsservice.dto.InspectionResponse;

public interface InspectionService {

    InspectionResponse create(InspectionRequest req, String performedBy);

    List<InspectionResponse> getAll(String result, Long timetableId);

    InspectionResponse getById(Long id);
}