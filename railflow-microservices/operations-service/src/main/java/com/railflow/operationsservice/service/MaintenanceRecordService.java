package com.railflow.operationsservice.service;

import java.util.List;

import com.railflow.operationsservice.dto.MaintenanceRequest;
import com.railflow.operationsservice.dto.MaintenanceResponse;
import com.railflow.operationsservice.dto.MaintenanceStatusRequest;

public interface MaintenanceRecordService {

    MaintenanceResponse create(MaintenanceRequest req, String performedBy);

    List<MaintenanceResponse> getAll(String status, Long timetableId);

    MaintenanceResponse getById(Long id);

    MaintenanceResponse changeStatus(Long id, MaintenanceStatusRequest req, String performedBy);
}