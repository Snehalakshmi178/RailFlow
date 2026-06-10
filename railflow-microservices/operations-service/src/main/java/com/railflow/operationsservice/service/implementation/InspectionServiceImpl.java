package com.railflow.operationsservice.service.implementation;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.railflow.operationsservice.dto.InspectionRequest;
import com.railflow.operationsservice.dto.InspectionResponse;
import com.railflow.operationsservice.dto.MaintenanceRequest;
import com.railflow.operationsservice.enums.AssetType;
import com.railflow.operationsservice.enums.InspectionStatus;
import com.railflow.operationsservice.enums.MaintenancePriority;
import com.railflow.operationsservice.feign.AssetClient;
import com.railflow.operationsservice.mapper.InspectionMapper;
import com.railflow.operationsservice.model.InspectionRecord;
import com.railflow.operationsservice.repository.InspectionRepository;
import com.railflow.operationsservice.security.AuditService;
import com.railflow.operationsservice.service.InspectionService;
import com.railflow.operationsservice.service.MaintenanceRecordService;

@Service
public class InspectionServiceImpl implements InspectionService {

    private final InspectionRepository inspectionRepository;
    private final AuditService auditService;
    private final InspectionMapper inspectionMapper;
    private final MaintenanceRecordService maintenanceRecordService;
    private final AssetClient assetClient;
    public InspectionServiceImpl(InspectionRepository inspectionRepository,
                                 AuditService auditService,
                                 InspectionMapper inspectionMapper,
                                 MaintenanceRecordService maintenanceRecordService,
                                 AssetClient assetClient) {
        this.inspectionRepository = inspectionRepository;
        this.auditService = auditService;
        this.inspectionMapper = inspectionMapper;
        this.maintenanceRecordService=maintenanceRecordService;
        this.assetClient=assetClient;
    }

    public InspectionResponse create(InspectionRequest req, String performedBy) {
        InspectionRecord record = inspectionMapper.toEntity(req);
        inspectionRepository.save(record);
        
        if (record.getResult() == InspectionStatus.FAIL) {
            MaintenanceRequest mReq = new MaintenanceRequest();
            mReq.setAssetType(record.getAssetType());
            mReq.setAssetId(record.getAssetId());
            mReq.setDescription("Auto-created from failed inspection #" + record.getId()
                    + (record.getRemarks() != null ? ": " + record.getRemarks() : ""));
            mReq.setPriority(MaintenancePriority.MEDIUM);
            mReq.setTimetableId(record.getTimetableId());
            maintenanceRecordService.create(mReq, performedBy);
            try {
            	
                if (record.getAssetType() == AssetType.WAGON) {
                    assetClient.updateWagonStatusInternal(record.getAssetId(), "UNDER_MAINTENANCE");
                    System.out.println("under_maintenance");
                } else if (record.getAssetType() == AssetType.LOCOMOTIVE) {
                    assetClient.updateLocomotiveStatusInternal(record.getAssetId(), "UNDER_MAINTENANCE");
                }
            } catch (Exception ex) {
                org.slf4j.LoggerFactory.getLogger(InspectionServiceImpl.class)
                        .warn("Asset status flip failed for {} #{}: {}",
                                record.getAssetType(), record.getAssetId(), ex.getMessage());
            }
        }
        auditService.log("CREATE_INSPECTION", "InspectionRecord", record.getId().toString(),
                performedBy, "Inspection created for " + req.getAssetType()
                        + " id=" + req.getAssetId() + " result=" + req.getResult());

        return inspectionMapper.toResponse(record);
    }

    public List<InspectionResponse> getAll(String result, Long timetableId) {
        List<InspectionRecord> records;

        if (timetableId != null) {
            records = inspectionRepository.findByTimetableId(timetableId);
        } else if (result != null && !result.isBlank()) {
            records = inspectionRepository.findByResult(
                    InspectionStatus.valueOf(result.toUpperCase()));
        } else {
            records = inspectionRepository.findAll();
        }

        return records.stream()
                .map(inspectionMapper::toResponse)
                .collect(Collectors.toList());
    }

    public InspectionResponse getById(Long id) {
        InspectionRecord record = inspectionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Inspection record not found: " + id));
        return inspectionMapper.toResponse(record);
    }
}