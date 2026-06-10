package com.railflow.operationsservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.railflow.operationsservice.enums.AssetType;
import com.railflow.operationsservice.enums.InspectionStatus;
import com.railflow.operationsservice.model.InspectionRecord;
@Repository
public interface InspectionRepository extends JpaRepository<InspectionRecord, Long> {
    List<InspectionRecord> findByTimetableId(Long timetableId);
    List<InspectionRecord> findByAssetTypeAndAssetId(AssetType assetType, Long assetId);
    List<InspectionRecord> findByResult(InspectionStatus result);
}
