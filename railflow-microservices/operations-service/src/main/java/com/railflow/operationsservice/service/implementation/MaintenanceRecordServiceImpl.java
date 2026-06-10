package com.railflow.operationsservice.service.implementation;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.railflow.operationsservice.dto.MaintenanceRequest;
import com.railflow.operationsservice.dto.MaintenanceResponse;
import com.railflow.operationsservice.dto.MaintenanceStatusRequest;
import com.railflow.operationsservice.dto.TaskCreateRequest;
import com.railflow.operationsservice.dto.UserResponse;
import com.railflow.operationsservice.enums.AssetType;
import com.railflow.operationsservice.enums.InspectionStatus;
import com.railflow.operationsservice.enums.MaintenanceStatus;
import com.railflow.operationsservice.enums.NotificationEntityType;
import com.railflow.operationsservice.enums.Role;
import com.railflow.operationsservice.enums.TaskStatus;
import com.railflow.operationsservice.enums.UserStatus;
import com.railflow.operationsservice.feign.AssetClient;
import com.railflow.operationsservice.feign.UserClient;
import com.railflow.operationsservice.mapper.MaintenanceMapper;
import com.railflow.operationsservice.model.InspectionRecord;
import com.railflow.operationsservice.model.MaintenanceRecord;
import com.railflow.operationsservice.model.Task;
import com.railflow.operationsservice.repository.InspectionRepository;
import com.railflow.operationsservice.repository.MaintenanceRepository;
import com.railflow.operationsservice.repository.TaskRepository;
import com.railflow.operationsservice.security.AuditService;
import com.railflow.operationsservice.service.MaintenanceRecordService;
import com.railflow.operationsservice.service.TaskService;

import jakarta.transaction.Transactional;

@Service
public class MaintenanceRecordServiceImpl implements MaintenanceRecordService {

    private final MaintenanceRepository maintenanceRepository;
    private final AuditService auditService;
    private final MaintenanceMapper maintenanceMapper;
    private final TaskService taskService;
    private final UserClient userClient;
    private final TaskRepository taskRepository;
    private final AssetClient assetClient;
    private final InspectionRepository inspectionRepository;
    public MaintenanceRecordServiceImpl(MaintenanceRepository maintenanceRepository,
                                        AuditService auditService,
                                        MaintenanceMapper maintenanceMapper,
                                        TaskServiceImpl taskService,
                                        UserClient userClient,
                                        AssetClient assetClient,
                                        TaskRepository taskRepository,
                                        InspectionRepository inspectionRepository) {
        this.maintenanceRepository = maintenanceRepository;
        this.auditService = auditService;
        this.maintenanceMapper = maintenanceMapper;
        this.taskService=taskService;
        this.userClient=userClient;
        this.assetClient=assetClient;
        this.taskRepository=taskRepository;
        this.inspectionRepository=inspectionRepository;
    }

    public MaintenanceResponse create(MaintenanceRequest req, String performedBy) {
        MaintenanceRecord record = maintenanceMapper.toEntity(req, performedBy);
        maintenanceRepository.save(record);

        assignTaskToCrew(record);
        auditService.log("CREATE_MAINTENANCE_RECORD", "MaintenanceRecord", record.getId().toString(),
                performedBy, "Maintenance record created for " + req.getAssetType()
                        + " id=" + req.getAssetId());

        return maintenanceMapper.toResponse(record);
    }

    public List<MaintenanceResponse> getAll(String status, Long timetableId) {
        List<MaintenanceRecord> records;

        if (timetableId != null) {
            records = maintenanceRepository.findByTimetableId(timetableId);
        } else if (status != null && !status.isBlank()) {
            records = maintenanceRepository.findByStatus(
                    MaintenanceStatus.valueOf(status.toUpperCase()));
        } else {
            records = maintenanceRepository.findAll();
        }

        return records.stream()
                .map(maintenanceMapper::toResponse)
                .collect(Collectors.toList());
    }

    public MaintenanceResponse getById(Long id) {
        MaintenanceRecord record = maintenanceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Maintenance record not found: " + id));
        return maintenanceMapper.toResponse(record);
    }

    public MaintenanceResponse changeStatus(Long id, MaintenanceStatusRequest req, String performedBy) {
        MaintenanceRecord record = maintenanceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Maintenance record not found: " + id));

        MaintenanceStatus oldStatus = record.getStatus();
        record.setStatus(req.getStatus());

        if (req.getNotes() != null && !req.getNotes().isBlank()) {
            String entry="["+LocalDateTime.now()+"by "+performedBy+" ]"+req.getNotes();
            String existing=record.getNotes();
            if(existing!=null && !existing.isBlank()) {
            	record.setNotes(existing+"\n"+entry);
            }
        }
        if (req.getStatus() == MaintenanceStatus.COMPLETED) {
            record.setCompletedAt(LocalDateTime.now());
        }

        maintenanceRepository.save(record);
        if(req.getStatus()==MaintenanceStatus.COMPLETED) {
        	flipAssetStatus(record.getAssetType(), record.getAssetId(), "AVAILABLE");
        	
        	List<Task> tasks=taskRepository.findByRelatedEntityIdAndRelatedEntityType(
        			record.getId(), NotificationEntityType.MAINTENANCE);
        	
        	tasks.stream().findFirst().ifPresent(x->{
        		x.setStatus(TaskStatus.COMPLETED);
        		taskRepository.save(x);
        	});
        	createPassInspection(record, performedBy);
        	
        }
        
        if (req.getStatus() == MaintenanceStatus.CANCELLED) {
            flipAssetStatus(record.getAssetType(), record.getAssetId(), "AVAILABLE");
            List<Task> tasks=taskRepository.findByRelatedEntityIdAndRelatedEntityType(
        			record.getId(), NotificationEntityType.MAINTENANCE);
        	
        	tasks.stream().findFirst().ifPresent(x->{
        		x.setStatus(TaskStatus.COMPLETED);
        		taskRepository.save(x);
        	});
        	createPassInspection(record, performedBy);
            
        }

        auditService.log("CHANGE_MAINTENANCE_STATUS", "MaintenanceRecord", id.toString(),
                performedBy, "Status changed: " + oldStatus + " → " + req.getStatus());

        return maintenanceMapper.toResponse(record);
    }
    @Transactional
    private void assignTaskToCrew(MaintenanceRecord record) {
        List<UserResponse> crew;
        try {
            crew = userClient.findByRole(Role.MAINTENANCE_CREW);
        } catch (Exception ex) {
        	org.slf4j.LoggerFactory.getLogger(MaintenanceRecordServiceImpl.class)
            .error("findByRole(MAINTENANCE_CREW) Feign call failed", ex);
            crew = List.of();
        }
        if (crew.isEmpty()) {
            throw new RuntimeException("No maintenance crew available to assign task");
        }
     // Only consider crew members who are actually free
        UserResponse free = crew.stream()
                .filter(u -> u.getStatus() == UserStatus.ACTIVE)
                .findFirst()
                .orElseThrow(() -> new RuntimeException(
                        "No ACTIVE maintenance crew available"));

        Long assignee = free.getId();

        TaskCreateRequest tReq = new TaskCreateRequest();
        tReq.setAssignedTo(assignee);
        tReq.setDescription("Maintenance task for " + record.getAssetType()
                + " id=" + record.getAssetId() + ": " + record.getDescription());
        tReq.setRelatedEntityType(NotificationEntityType.MAINTENANCE);
        tReq.setRelatedEntityId(record.getId());
        tReq.setDueDate(LocalDateTime.now().plusDays(1));

        taskService.create(tReq);
    }
    private void flipAssetStatus(AssetType type, Long assetId, String newStatus) {
        try {
            if (type == AssetType.WAGON) {
                assetClient.updateWagonStatusInternal(assetId, newStatus);
            } else if (type == AssetType.LOCOMOTIVE) {
                assetClient.updateLocomotiveStatusInternal(assetId, newStatus);
            }
        } catch (Exception ex) {
            org.slf4j.LoggerFactory.getLogger(MaintenanceRecordServiceImpl.class)
                    .warn("Failed to flip {} #{} to {}: {}",
                            type, assetId, newStatus, ex.getMessage());
        }
    }
    private void createPassInspection(MaintenanceRecord record, String performedBy) {
        try {
            InspectionRecord ins = new InspectionRecord();
            ins.setAssetType(record.getAssetType());
            ins.setAssetId(record.getAssetId());
            ins.setTimetableId(record.getTimetableId());
            ins.setInspectionDate(LocalDate.now());
            ins.setInspectedBy(performedBy);
            ins.setResult(InspectionStatus.PASS);
            ins.setRemarks("Auto-created from maintenance #" + record.getId() + " (PASS)");
            ins.setCreatedAt(LocalDateTime.now());

            inspectionRepository.save(ins);   // ← direct repo insert
        } catch (Exception ex) {
            org.slf4j.LoggerFactory.getLogger(MaintenanceRecordServiceImpl.class)
                    .warn("Failed to auto-create PASS inspection for maintenance #{}: {}",
                            record.getId(), ex.getMessage());
        }
    }
}