package com.railflow.assetservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.railflow.assetservice.enums.AssetOperationalStatus;
import com.railflow.assetservice.model.Locomotive;
@Repository
public interface LocomotiveRepository extends JpaRepository<Locomotive, Long> {
    boolean existsBySerialNumber(String serialNumber);
    List<Locomotive> findByStatus(AssetOperationalStatus status);
}
