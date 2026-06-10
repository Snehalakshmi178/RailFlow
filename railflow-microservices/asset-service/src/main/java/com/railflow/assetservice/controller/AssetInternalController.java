package com.railflow.assetservice.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.railflow.assetservice.dto.TimetableResponse;
import com.railflow.assetservice.dto.TrainResponse;
import com.railflow.assetservice.enums.AssetOperationalStatus;
import com.railflow.assetservice.exception.EntityNotFoundException;
import com.railflow.assetservice.mapper.TimetableMapper;
import com.railflow.assetservice.mapper.TrainMapper;
import com.railflow.assetservice.model.Locomotive;
import com.railflow.assetservice.model.Timetable;
import com.railflow.assetservice.model.Train;
import com.railflow.assetservice.model.Wagon;
import com.railflow.assetservice.repository.LocomotiveRepository;
import com.railflow.assetservice.repository.TimetableRepository;
import com.railflow.assetservice.repository.TrainRepository;
import com.railflow.assetservice.repository.WagonRepository;
import com.railflow.assetservice.service.TimetableService;

/**
 * Cross-service endpoints invoked by sister services (currently only
 * cargo-service) via Feign.
 *
 * <p>Lives under {@code /internal} so it's reachable without JWT (sister
 * services don't propagate the caller's Authorization header) and is not
 * exposed through the api-gateway.</p>
 */
@RestController
@RequestMapping("/internal")
public class AssetInternalController {

    @Autowired
    private TimetableRepository timetableRepository;

    @Autowired
    private TimetableMapper timetableMapper;
    
    @Autowired
    private TimetableService timetableService;
    
    @Autowired
    private TrainRepository trainRepository;
    
    @Autowired
    private TrainMapper trainMapper;
    
    @Autowired
    private WagonRepository wagonRepository;
    
    @Autowired
    private LocomotiveRepository locomotiveRepository;

    /**
     * Lookup timetable by id — used by cargo-service's ManifestServiceImpl
     * and ManifestMapper to read pathCode, departureTime, and status.
     *
     * <p>Returns 404 if the timetable does not exist.</p>
     */
    @GetMapping("/timetables/{id}")
    public ResponseEntity<com.railflow.assetservice.dto.TimetableResponse> findTimetableById(
            @PathVariable Long id) {
        Timetable timetable = timetableRepository.findById(id).orElse(null);
        if (timetable == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(timetableMapper.toDto(timetable));
    }
    @GetMapping("/timetables/by-route")
    public ResponseEntity<List<TimetableResponse>> findByRoute(
            @RequestParam("origin") String origin,
            @RequestParam("destination") String destination) {
        return ResponseEntity.ok(
                timetableService.findPublishedByRoute(origin, destination));
    }
    @GetMapping("/trains/{id}")
    public ResponseEntity<TrainResponse>findTrainById(@PathVariable("id") Long id){
    	Train train=trainRepository.findById(id).orElseThrow(()->new EntityNotFoundException("Train "+ id+"not found"));
    	return ResponseEntity.ok(trainMapper.toResponse(train));
    }
    @PutMapping("/wagons/{id}/status")
    public ResponseEntity<Void> updateWagonStatusInternal(@PathVariable("id") Long id, @RequestParam("status") String status){
    	Wagon wagon=wagonRepository.findById(id).orElseThrow(()->new EntityNotFoundException("Wagon "+id+" is not found"));
    	
    	wagon.setStatus(AssetOperationalStatus.valueOf(status));
    	wagonRepository.save(wagon);
    	return ResponseEntity.noContent().build();
    }
    @PutMapping("/locomotives/{id}/status")
    public ResponseEntity<Void> updateLocomotiveStatusInternal(
            @PathVariable Long id,
            @RequestParam("status") String status) {

        Locomotive loco = locomotiveRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Locomotive", id));
        loco.setStatus(AssetOperationalStatus.valueOf(status));
        locomotiveRepository.save(loco);
        return ResponseEntity.noContent().build();
    }
}
