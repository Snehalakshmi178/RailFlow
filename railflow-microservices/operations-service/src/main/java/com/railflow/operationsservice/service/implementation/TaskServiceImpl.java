package com.railflow.operationsservice.service.implementation;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.railflow.operationsservice.dto.TaskCreateRequest;
import com.railflow.operationsservice.dto.TaskResponse;
import com.railflow.operationsservice.dto.TaskStatusRequest;
import com.railflow.operationsservice.dto.UserResponse;
import com.railflow.operationsservice.enums.NotificationCategory;
import com.railflow.operationsservice.enums.NotificationStatus;
import com.railflow.operationsservice.enums.Role;
import com.railflow.operationsservice.enums.TaskStatus;
import com.railflow.operationsservice.feign.UserClient;
import com.railflow.operationsservice.mapper.TaskMapper;
import com.railflow.operationsservice.model.Notification;
import com.railflow.operationsservice.model.Task;
import com.railflow.operationsservice.repository.NotificationRepository;
import com.railflow.operationsservice.repository.TaskRepository;
import com.railflow.operationsservice.security.AuditService;
import com.railflow.operationsservice.service.TaskService;

@Service
public class TaskServiceImpl implements TaskService {

    private final TaskRepository taskRepository;
    private final NotificationRepository notificationRepository;
    private final UserClient userClient;
    private final AuditService auditService;
    private final TaskMapper taskMapper;

    public TaskServiceImpl(TaskRepository taskRepository,
                           NotificationRepository notificationRepository,
                           UserClient userClient,
                           AuditService auditService,
                           TaskMapper taskMapper) {
        this.taskRepository = taskRepository;
        this.notificationRepository = notificationRepository;
        this.userClient = userClient;
        this.auditService = auditService;
        this.taskMapper = taskMapper;
    }

    public TaskResponse create(TaskCreateRequest req) {
        // Cross-service: verify user exists in auth-service via Feign
        UserResponse user = null;
        try {
            user = userClient.findById(req.getAssignedTo());
        } catch (Exception ex) {
            // fall through to null check below
        }
        if (user == null) {
            throw new RuntimeException("User not found: " + req.getAssignedTo());
        }

        Task task = taskMapper.toEntity(req);
        taskRepository.save(task);

        auditService.log("CREATE_TASK", "Task", task.getId().toString(),
                "SYSTEM", "Task assigned to userId=" + req.getAssignedTo() + " due=" + req.getDueDate());

        return taskMapper.toResponse(task);
    }

    public List<TaskResponse> getMyTasks(String email, String status) {
        // Cross-service: lookup user by email
        UserResponse user;
        try {
            user = userClient.findByEmail(email);
        } catch (Exception ex) {
            throw new RuntimeException("User not found: " + email);
        }
        if (user == null) {
            throw new RuntimeException("User not found: " + email);
        }

        List<Task> tasks;
        if (status != null && !status.isBlank()) {
            tasks = taskRepository.findByAssignedToAndStatus(
                    user.getId(), TaskStatus.valueOf(status.toUpperCase())
            );
        } else {
            tasks = taskRepository.findByAssignedTo(user.getId());
        }

        return tasks.stream()
                .map(taskMapper::toResponse)
                .collect(Collectors.toList());
    }

    public TaskResponse getById(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found: " + id));
        return taskMapper.toResponse(task);
    }

    public TaskResponse updateStatus(Long id, TaskStatusRequest req, String email) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found: " + id));

        // Cross-service: lookup user by email
        UserResponse user;
        try {
            user = userClient.findByEmail(email);
        } catch (Exception ex) {
            throw new RuntimeException("User not found: " + email);
        }
        if (user == null) {
            throw new RuntimeException("User not found: " + email);
        }

        if (!task.getAssignedTo().equals(user.getId())) {
            throw new RuntimeException("Access denied: task is not assigned to this user");
        }

        TaskStatus oldStatus = task.getStatus();
        task.setStatus(req.getStatus());
        taskRepository.save(task);

        auditService.log("UPDATE_TASK_STATUS", "Task", id.toString(),
                email, "Status changed: " + oldStatus + " → " + req.getStatus());

        

        return taskMapper.toResponse(task);
    }

    public List<TaskResponse> getAll(String status) {
        List<Task> tasks;
        if (status != null && !status.isBlank()) {
            tasks = taskRepository.findByStatus(TaskStatus.valueOf(status.toUpperCase()));
        } else {
            tasks = taskRepository.findAll();
        }
        return tasks.stream()
                .map(taskMapper::toResponse)
                .collect(Collectors.toList());
    }

    
}
