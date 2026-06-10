package com.railflow.assetservice.service.implementation;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.railflow.assetservice.dto.WagonRequest;
import com.railflow.assetservice.dto.WagonResponse;
import com.railflow.assetservice.dto.WagonStatusRequest;
import com.railflow.assetservice.enums.AssetOperationalStatus;
import com.railflow.assetservice.enums.WagonType;
import com.railflow.assetservice.exception.EntityAlreadyExistException;
import com.railflow.assetservice.exception.EntityNotFoundException;
import com.railflow.assetservice.mapper.WagonMapper;
import com.railflow.assetservice.model.Wagon;
import com.railflow.assetservice.repository.WagonRepository;
import com.railflow.assetservice.security.AuditService;
import com.railflow.assetservice.service.WagonService;

@Service
public class WagonServiceImpl implements WagonService {

    @Autowired private WagonRepository wagonRepository;
    @Autowired private AuditService auditService;
    @Autowired private WagonMapper wagonMapper;

    public WagonResponse register(WagonRequest req, String performedBy) {
        if (wagonRepository.existsBySerialNumber(req.getSerialNumber()))
            throw new EntityAlreadyExistException("Wagon",Long.parseLong(req.getSerialNumber()));

        Wagon wagon = wagonMapper.toEntity(req);
        wagonRepository.save(wagon);
        auditService.log("REGISTER_WAGON", "Wagon", wagon.getId().toString(),
            performedBy, "Wagon registered: " + wagon.getSerialNumber());

        return wagonMapper.toResponse(wagon);
    }

    public List<WagonResponse> getAll(String type, String status) {

        boolean hasType   = type   != null && !type.isBlank();
        boolean hasStatus = status != null && !status.isBlank();

        List<Wagon> wagons;
        if (hasType && hasStatus) {
            wagons = wagonRepository.findByTypeAndStatus(
                    WagonType.valueOf(type.toUpperCase()),
                    AssetOperationalStatus.valueOf(status.toUpperCase()));
        } else if (hasType) {
            wagons = wagonRepository.findByType(WagonType.valueOf(type.toUpperCase()));
        } else if (hasStatus) {
            wagons = wagonRepository.findByStatus(
                    AssetOperationalStatus.valueOf(status.toUpperCase()));
        } else {
            wagons = wagonRepository.findAll();
        }

        return wagons.stream()
                .map(wagonMapper::toResponse)
                .collect(Collectors.toList());
    }

    public WagonResponse getById(Long id) {
        Wagon wagon = wagonRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Wagon not found: " + id));
        return wagonMapper.toResponse(wagon);
    }

    public WagonResponse update(Long id, WagonRequest req, String performedBy) {
        Wagon wagon = wagonRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Wagon",id));

        if (!wagon.getSerialNumber().equals(req.getSerialNumber())
                && wagonRepository.existsBySerialNumber(req.getSerialNumber()))
            throw new EntityAlreadyExistException("Serial number already exists: " + req.getSerialNumber());

        wagon.setType(req.getType());
        wagon.setCapacityTon(req.getCapacityTon());
        wagon.setSerialNumber(req.getSerialNumber());
        wagonRepository.save(wagon);
        auditService.log("UPDATE_WAGON", "Wagon", id.toString(),
            performedBy, "Wagon updated: " + wagon.getSerialNumber());

        return wagonMapper.toResponse(wagon);
    }

    public WagonResponse changeStatus(Long id, WagonStatusRequest req, String performedBy) {
        Wagon wagon = wagonRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Wagon not found: " + id));

        AssetOperationalStatus oldStatus = wagon.getStatus();
        wagon.setStatus(req.getStatus());
        wagonRepository.save(wagon);
        auditService.log("CHANGE_WAGON_STATUS", "Wagon", id.toString(),
            performedBy, "Status changed: " + oldStatus + " → " + req.getStatus());

        return wagonMapper.toResponse(wagon);
    }
}