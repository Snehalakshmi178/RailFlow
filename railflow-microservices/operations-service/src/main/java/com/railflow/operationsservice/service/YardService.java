package com.railflow.operationsservice.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.railflow.operationsservice.dto.YardRequest;
import com.railflow.operationsservice.dto.YardResponse;

@Service
public interface YardService {
	
	public YardResponse create(YardRequest req, String performedBy);
	public List<YardResponse> getAll();

}
