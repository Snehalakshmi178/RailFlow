package com.railflow.operationsservice.service.implementation;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.railflow.operationsservice.dto.NotificationCreateRequest;
import com.railflow.operationsservice.dto.NotificationResponse;
import com.railflow.operationsservice.dto.NotificationStatusRequest;
import com.railflow.operationsservice.dto.UserResponse;
import com.railflow.operationsservice.enums.NotificationCategory;
import com.railflow.operationsservice.enums.NotificationStatus;
import com.railflow.operationsservice.feign.UserClient;
import com.railflow.operationsservice.mapper.NotificationMapper;
import com.railflow.operationsservice.model.Notification;
import com.railflow.operationsservice.repository.NotificationRepository;
import com.railflow.operationsservice.security.AuditService;
import com.railflow.operationsservice.service.NotificationService;

@Service
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserClient userClient;
    private final AuditService auditService;
    private final NotificationMapper notificationMapper;

    public NotificationServiceImpl(NotificationRepository notificationRepository,
                                   UserClient userClient,
                                   AuditService auditService,
                                   NotificationMapper notificationMapper) {
        this.notificationRepository = notificationRepository;
        this.userClient = userClient;
        this.auditService = auditService;
        this.notificationMapper = notificationMapper;
    }

    public NotificationResponse create(NotificationCreateRequest req) {
        // Cross-service: verify user exists via Feign
        UserResponse user = null;
        try {
            user = userClient.findById(req.getUserId());
        } catch (Exception ignored) {
            // fall through
        }
        if (user == null) {
            throw new RuntimeException("User not found: " + req.getUserId());
        }

        Notification notification = notificationMapper.toEntity(req);
        notificationRepository.save(notification);

        auditService.log("CREATE_NOTIFICATION", "Notification", notification.getId().toString(),
                "SYSTEM", "Notification sent to userId=" + req.getUserId() + " [" + req.getCategory() + "]");

        return notificationMapper.toResponse(notification);
    }

    public List<NotificationResponse> getMyNotifications(String email, String status, String category) {
        // Cross-service: lookup user via Feign
        UserResponse user;
        try {
            user = userClient.findByEmail(email);
        } catch (Exception ex) {
            throw new RuntimeException("User not found: " + email);
        }
        if (user == null) {
            throw new RuntimeException("User not found: " + email);
        }

        List<Notification> notifications;

        if (status != null && !status.isBlank() && category != null && !category.isBlank()) {
            notifications = notificationRepository.findByUserIdAndStatusAndCategory(
                    user.getId(),
                    NotificationStatus.valueOf(status.toUpperCase()),
                    NotificationCategory.valueOf(category.toUpperCase())
            );
        } else if (status != null && !status.isBlank()) {
            notifications = notificationRepository.findByUserIdAndStatus(
                    user.getId(), NotificationStatus.valueOf(status.toUpperCase())
            );
        } else if (category != null && !category.isBlank()) {
            notifications = notificationRepository.findByUserIdAndCategory(
                    user.getId(), NotificationCategory.valueOf(category.toUpperCase())
            );
        } else {
            notifications = notificationRepository.findByUserId(user.getId());
        }

        return notifications.stream()
                .map(notificationMapper::toResponse)
                .collect(Collectors.toList());
    }

    public NotificationResponse getById(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found: " + id));
        return notificationMapper.toResponse(notification);
    }

    public NotificationResponse updateStatus(Long id, NotificationStatusRequest req, String email) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found: " + id));

        // Cross-service: lookup user via Feign
        UserResponse user;
        try {
            user = userClient.findByEmail(email);
        } catch (Exception ex) {
            throw new RuntimeException("User not found: " + email);
        }
        if (user == null) {
            throw new RuntimeException("User not found: " + email);
        }

        if (!notification.getUserId().equals(user.getId())) {
            throw new RuntimeException("Access denied: notification does not belong to this user");
        }

        NotificationStatus oldStatus = notification.getStatus();
        notification.setStatus(req.getStatus());
        notificationRepository.save(notification);

        auditService.log("UPDATE_NOTIFICATION_STATUS", "Notification", id.toString(),
                email, "Status changed: " + oldStatus + " → " + req.getStatus());

        return notificationMapper.toResponse(notification);
    }

    public List<NotificationResponse> getAll(String status, String category) {
        List<Notification> notifications;

        if (status != null && !status.isBlank() && category != null && !category.isBlank()) {
            notifications = notificationRepository.findAll().stream()
                    .filter(n -> n.getStatus() == NotificationStatus.valueOf(status.toUpperCase())
                            && n.getCategory() == NotificationCategory.valueOf(category.toUpperCase()))
                    .collect(Collectors.toList());
        } else if (status != null && !status.isBlank()) {
            notifications = notificationRepository.findByStatus(
                    NotificationStatus.valueOf(status.toUpperCase()));
        } else if (category != null && !category.isBlank()) {
            notifications = notificationRepository.findByCategory(
                    NotificationCategory.valueOf(category.toUpperCase()));
        } else {
            notifications = notificationRepository.findAll();
        }

        return notifications.stream()
                .map(notificationMapper::toResponse)
                .collect(Collectors.toList());
    }
}
