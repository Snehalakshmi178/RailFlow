package com.railflow.assetservice.service;

import java.util.List;

import com.railflow.assetservice.dto.PathConflictResponse;
import com.railflow.assetservice.dto.ResolveConflictRequest;
import com.railflow.assetservice.model.Timetable;

public interface PathConflictService {
    List<PathConflictResponse> getAllUnresolved();
    void detect(Timetable newTimetable);
    public PathConflictResponse resolve(Long id, ResolveConflictRequest req, String resolvedBy);
}
