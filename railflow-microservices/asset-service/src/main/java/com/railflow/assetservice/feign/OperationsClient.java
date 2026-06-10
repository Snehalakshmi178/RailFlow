package com.railflow.assetservice.feign;

import java.util.Optional;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

import com.railflow.assetservice.dto.NotificationCreateRequest;
import com.railflow.assetservice.dto.TaskCreateRequest;
import com.railflow.assetservice.dto.YardSlotInfo;
import com.railflow.assetservice.enums.AssetType;
import com.railflow.assetservice.enums.NotificationEntityType;

/**
 * Feign client for operations-service.
 *
 * <p>Used by:
 * <ul>
 *   <li>WagonAssignmentServiceImpl — find which yard slot a wagon is in
 *       (used by getAvailableWagons to build WagonAvailableResponse)</li>
 *   <li>TimetableServiceImpl — same lookup for timetable assets response</li>
 *   <li>PathConflictServiceImpl — create dispatcher tasks + send notifications</li>
 * </ul>
 * </p>
 */
@FeignClient(name = "operations-service")
public interface OperationsClient {

    /**
     * Look up the yard slot occupied by a given asset, if any.
     * Returns an empty Optional if the asset is not currently in a slot.
     */
    @GetMapping("/internal/yard-slots/by-asset")
    Optional<YardSlotInfo> findSlotByAsset(
            @RequestParam("assetType") AssetType assetType,
            @RequestParam("assetId") Long assetId);

    /** Create a task on operations-service. */
    @PostMapping("/internal/tasks")
    void createTask(@RequestBody TaskCreateRequest req);

    /** Create a notification on operations-service. */
    @PostMapping("/internal/notifications")
    void createNotification(@RequestBody NotificationCreateRequest req);
    
    @PutMapping("/internal/tasks/complete-by-entity")
    void completeTasksByRelatedEntity(
            @RequestParam("entityType") NotificationEntityType entityType,
            @RequestParam("entityId")   Long entityId);
}
