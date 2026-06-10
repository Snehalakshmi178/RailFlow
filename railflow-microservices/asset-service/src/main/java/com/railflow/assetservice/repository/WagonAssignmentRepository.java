package com.railflow.assetservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.railflow.assetservice.enums.AssetAssignmentStatus;
import com.railflow.assetservice.model.WagonAssignment;
@Repository
public interface WagonAssignmentRepository extends JpaRepository<WagonAssignment,Long>{
	List<WagonAssignment> findByTimetableId(Long timetableId);
	boolean existsByBookingIdAndTimetableId(
            Long bookingId, Long timetableId);
	
	boolean existsByBookingIdAndAssetAssignmentStatusIn(Long wagonId,List<AssetAssignmentStatus> statuses);
	List<WagonAssignment> findByAssetAssignmentStatusIn(List<AssetAssignmentStatus> statuses);


}
