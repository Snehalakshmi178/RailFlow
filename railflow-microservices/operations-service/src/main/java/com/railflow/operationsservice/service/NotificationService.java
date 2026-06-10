package com.railflow.operationsservice.service;

import java.util.List;

import com.railflow.operationsservice.dto.NotificationCreateRequest;
import com.railflow.operationsservice.dto.NotificationResponse;
import com.railflow.operationsservice.dto.NotificationStatusRequest;

public interface NotificationService {

    NotificationResponse create(NotificationCreateRequest req);

    List<NotificationResponse> getMyNotifications(String email, String status, String category);

    NotificationResponse getById(Long id);

    NotificationResponse updateStatus(Long id, NotificationStatusRequest req, String email);

    List<NotificationResponse> getAll(String status, String category);
}