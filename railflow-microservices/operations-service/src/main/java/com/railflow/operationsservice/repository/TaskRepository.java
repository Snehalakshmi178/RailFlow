package com.railflow.operationsservice.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.railflow.operationsservice.enums.NotificationEntityType;
import com.railflow.operationsservice.enums.TaskStatus;
import com.railflow.operationsservice.model.Task;
@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByAssignedTo(Long assignedTo);
    List<Task> findByAssignedToAndStatus(Long assignedTo, TaskStatus status);
    List<Task> findByStatus(TaskStatus status);
    List<Task> findByRelatedEntityIdAndRelatedEntityType(Long relatedEntityId, NotificationEntityType relatedEntityType);
    
}
