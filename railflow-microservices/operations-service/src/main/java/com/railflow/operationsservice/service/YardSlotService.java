package com.railflow.operationsservice.service;

import java.util.List;

import com.railflow.operationsservice.dto.YardSlotRequest;
import com.railflow.operationsservice.dto.YardSlotResponse;

public interface YardSlotService {
    YardSlotResponse configure(YardSlotRequest req, String performedBy);
    List<YardSlotResponse> getSlotMap();
    List<YardSlotResponse> getByYard(Long yardId);
}
