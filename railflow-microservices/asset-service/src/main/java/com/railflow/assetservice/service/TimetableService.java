package com.railflow.assetservice.service;

import java.util.List;

import com.railflow.assetservice.dto.PageResponse;
import com.railflow.assetservice.dto.TimetableAssetsResponse;
import com.railflow.assetservice.dto.TimetableRequest;
import com.railflow.assetservice.dto.TimetableResponse;
import com.railflow.assetservice.dto.TimetableStatusRequest;
import com.railflow.assetservice.dto.TimetableUpdateRequest;

public interface TimetableService {
    TimetableResponse create(TimetableRequest req, String perfomedBy);
    List<TimetableResponse> getAll(String status);
    
    TimetableAssetsResponse getAssets(Long id);
    TimetableResponse update(Long id, TimetableUpdateRequest req, String performedBy);
    TimetableResponse updateStatus(Long id, TimetableStatusRequest req, String performedBy);
    public PageResponse<TimetableResponse> getAllByPageAndSort(int page,int size,String sortBy);
    
    List<TimetableResponse> findPublishedByRoute(String origin,String destination);
}
