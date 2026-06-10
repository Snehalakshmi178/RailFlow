package com.railflow.assetservice.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.railflow.assetservice.enums.TrainStatus;
import com.railflow.assetservice.model.Train;
@Repository
public interface TrainRepository extends JpaRepository<Train, Long> {
    boolean existsByNumber(String number);
    Optional<Train> findByNumber(String number);
    List<Train> findByStatus(TrainStatus status);
}
