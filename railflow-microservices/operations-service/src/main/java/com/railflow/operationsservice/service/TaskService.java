package com.railflow.operationsservice.service;

import java.util.List;

import com.railflow.operationsservice.dto.TaskCreateRequest;
import com.railflow.operationsservice.dto.TaskResponse;
import com.railflow.operationsservice.dto.TaskStatusRequest;

public interface TaskService {

    TaskResponse create(TaskCreateRequest req);

    List<TaskResponse> getMyTasks(String email, String status);

    TaskResponse getById(Long id);

    TaskResponse updateStatus(Long id, TaskStatusRequest req, String email);

    List<TaskResponse> getAll(String status);
}