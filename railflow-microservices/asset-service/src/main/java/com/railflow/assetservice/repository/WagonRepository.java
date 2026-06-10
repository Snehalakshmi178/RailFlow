package com.railflow.assetservice.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.railflow.assetservice.enums.AssetOperationalStatus;
import com.railflow.assetservice.enums.WagonType;
import com.railflow.assetservice.model.Wagon;
@Repository
public interface WagonRepository extends JpaRepository<Wagon, Long> {
    boolean existsBySerialNumber(String serialNumber);
    List<Wagon> findByStatus(AssetOperationalStatus status);
    List<Wagon> findByType(WagonType type);
    List<Wagon> findByTypeAndStatus(WagonType type, AssetOperationalStatus status);
}
