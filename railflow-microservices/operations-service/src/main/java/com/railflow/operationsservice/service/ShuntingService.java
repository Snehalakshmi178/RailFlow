package com.railflow.operationsservice.service;

import java.util.List;

import com.railflow.operationsservice.dto.AssignSlotRequest;
import com.railflow.operationsservice.dto.ShuntingRequest;
import com.railflow.operationsservice.dto.ShuntingResponse;
import com.railflow.operationsservice.dto.YardSlotResponse;

public interface ShuntingService {
    ShuntingResponse shunt(ShuntingRequest req, String performedBy);
    YardSlotResponse assignSlot(Long yardId, Long slotId, AssignSlotRequest req, String performedBy);
    YardSlotResponse releaseSlot(Long yardId, Long slotId, String performedBy);
    List<YardSlotResponse> getSlotsByYard(Long yardId);
}