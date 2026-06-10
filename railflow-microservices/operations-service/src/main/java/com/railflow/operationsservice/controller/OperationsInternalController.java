package com.railflow.operationsservice.controller;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.railflow.operationsservice.dto.NotificationCreateRequest;
import com.railflow.operationsservice.dto.NotificationResponse;
import com.railflow.operationsservice.dto.TaskCreateRequest;
import com.railflow.operationsservice.dto.TaskResponse;
import com.railflow.operationsservice.dto.YardSlotInfo;
import com.railflow.operationsservice.enums.AssetType;
import com.railflow.operationsservice.enums.NotificationEntityType;
import com.railflow.operationsservice.enums.TaskStatus;
import com.railflow.operationsservice.model.Task;
import com.railflow.operationsservice.model.YardSlot;
import com.railflow.operationsservice.repository.TaskRepository;
import com.railflow.operationsservice.repository.YardSlotRepository;
import com.railflow.operationsservice.service.NotificationService;
import com.railflow.operationsservice.service.TaskService;

/**
 * Cross-service endpoints invoked by sister services (currently only
 * asset-service) via Feign.
 *
 * <p>These endpoints live under {@code /internal} so they:
 * <ul>
 *   <li>Are reachable without JWT (sister-service Feign clients don't
 *       propagate the original caller's Authorization header).</li>
 *   <li>Are NOT exposed through the api-gateway (which only routes
 *       {@code /api/**}), so external clients cannot reach them.</li>
 * </ul>
 * </p>
 *
 * <p>Task and Notification creation are exposed here as separate endpoints
 * even though equivalent {@code POST /api/tasks} and {@code POST /api/notifications}
 * exist on the user-facing controllers — those require JWT and would reject
 * Feign calls.</p>
 */
@RestController
@RequestMapping("/internal")
public class OperationsInternalController {

    @Autowired
    private YardSlotRepository yardSlotRepository;

    @Autowired
    private TaskService taskService;

    @Autowired
    private NotificationService notificationService;
    
    @Autowired
    private TaskRepository taskRepository;

    /**
     * Look up the yard slot currently occupied by a given asset.
     * Returns 204 if the asset is not in any slot.
     */
    /*
     Called by getMatchingWagonsforBooking of WagonAssignmentService(used to retrived eligible wagons along with location.
     That's why findSlotByAsset is called
     Also, Called by getAssets method of timetableService,to retrieve the assets linked with a manifest along tih location.
     */
    @GetMapping("/yard-slots/by-asset")
    public ResponseEntity<YardSlotInfo> findSlotByAsset(
            @RequestParam("assetType") AssetType assetType,
            @RequestParam("assetId") Long assetId) {

        Optional<YardSlot> slot = yardSlotRepository
                .findByAssignedAssetTypeAndAssignedAssetId(assetType, assetId);
        if (slot.isEmpty()) {
            return ResponseEntity.noContent().build();
        }
        YardSlot s = slot.get();
        Long slotId=s.getSlotId();
        Long yardId=s.getYard().getId();
        String trackNumber=s.getTrackNumber();
        int position=s.getPosition();
        return ResponseEntity.ok(new YardSlotInfo(slotId,yardId,trackNumber,position));
    }

    /**
     * Create a task on behalf of a sister service.
     * Called by asset-service's PathConflictServiceImpl when a conflict is
     * detected and a dispatcher needs to resolve it.
     */
    @PostMapping("/tasks")
    public ResponseEntity<TaskResponse> createTask(@RequestBody TaskCreateRequest req) {
        return ResponseEntity.ok(taskService.create(req));
    }

    /**
     * Create a notification on behalf of a sister service.
     * Called by asset-service's PathConflictServiceImpl when a conflict
     * needs to be broadcast to dispatchers and admins.
     */
    @PostMapping("/notifications")
    public ResponseEntity<NotificationResponse> createNotification(
            @RequestBody NotificationCreateRequest req) {
        return ResponseEntity.ok(notificationService.create(req));
    }
    
    @PutMapping("/tasks/complete-by-entity")
    public ResponseEntity<Void> completeTasksByRelatedEntity(
            @RequestParam("entityType") NotificationEntityType entityType,
            @RequestParam("entityId")   Long entityId) {

        List<Task> tasks = taskRepository
                .findByRelatedEntityIdAndRelatedEntityType(entityId, entityType);

        tasks.forEach(t -> {
            if (t.getStatus() != TaskStatus.COMPLETED) {
                t.setStatus(TaskStatus.COMPLETED);
            }
        });
        taskRepository.saveAll(tasks);
        return ResponseEntity.noContent().build();
    }
}
