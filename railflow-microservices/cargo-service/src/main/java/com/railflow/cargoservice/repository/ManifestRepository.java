package com.railflow.cargoservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import com.railflow.cargoservice.enums.ManifestStatus;
import com.railflow.cargoservice.model.Manifest;
@Repository
public interface ManifestRepository extends JpaRepository<Manifest, Long> {
    List<Manifest> findByStatus(ManifestStatus status);
    boolean existsByTimetableId(Long timetableId);
    Manifest findByTimetableId(Long timetableId);
    List<Manifest> findByTimetableIdInAndStatus(List<Long> timetableIds, ManifestStatus status);
    
}
