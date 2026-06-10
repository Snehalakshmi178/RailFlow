package com.railflow.assetservice.controller;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.railflow.assetservice.api.APIResponse;
import com.railflow.assetservice.dto.PageResponse;
import com.railflow.assetservice.dto.TimetableAssetsResponse;
import com.railflow.assetservice.dto.TimetableRequest;
import com.railflow.assetservice.dto.TimetableResponse;
import com.railflow.assetservice.dto.TimetableStatusRequest;
import com.railflow.assetservice.dto.TimetableUpdateRequest;
import com.railflow.assetservice.dto.TrainMonthlyDetail;
import com.railflow.assetservice.repository.TimetableRepository;
import com.railflow.assetservice.service.TimetableService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/timetables")
public class TimetableController {

    private final TimetableService timetableService;
    private final TimetableRepository timetableRepository;

    public TimetableController(TimetableService timetableService,TimetableRepository timetableRepository) {
        this.timetableService = timetableService;
        this.timetableRepository=timetableRepository;
    }

    
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER')")
    public ResponseEntity<APIResponse<TimetableResponse>> create(
            @Valid @RequestBody TimetableRequest req,
            Authentication auth) {

        TimetableResponse res = timetableService.create(req, auth.getName());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(APIResponse.success("Timetable created successfully", res));
    }

    
    @GetMapping("/page")
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER')")
    public ResponseEntity<APIResponse<PageResponse<TimetableResponse>>>getAllByPageAndSort(@RequestParam(name="page")int page,@RequestParam(name="size") int size, @RequestParam(name="sortBy") String sortBy){
    	     PageResponse<TimetableResponse> res=timetableService.getAllByPageAndSort(page,size,sortBy);
    	     return ResponseEntity.ok(APIResponse.success("Retrieved Successfully",res));
    }
    
   
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER','ENGINEER','MAINTENANCE_CREW','YARD_MANAGER')")
    public ResponseEntity<APIResponse<List<TimetableResponse>>> getAll(
            @RequestParam(required = false) String status) {

        List<TimetableResponse> res = timetableService.getAll(status);
        return ResponseEntity.ok(
                APIResponse.success("Timetables fetched successfully", res));
    }

   

    //id - timetableId
    @GetMapping("/{id}/assets")
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER','ENGINEER','MAINTENANCE_CREW','YARD_MANAGER')")
    public ResponseEntity<APIResponse<TimetableAssetsResponse>> getAssets(
            @PathVariable Long id) {

        TimetableAssetsResponse res = timetableService.getAssets(id);
        return ResponseEntity.ok(
                APIResponse.success("Assets fetched successfully", res));
    }

   
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER')")
    public ResponseEntity<APIResponse<TimetableResponse>> update(
            @PathVariable Long id,
            @Valid @RequestBody TimetableUpdateRequest req,
            Authentication auth) {

        TimetableResponse res = timetableService.update(id, req, auth.getName());
        return ResponseEntity.ok(
                APIResponse.success("Timetable updated successfully", res));
    }
    @PutMapping("/status/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','DISPATCHER')")
    public ResponseEntity<APIResponse<TimetableResponse>> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody TimetableStatusRequest req,
            Authentication auth) {

        TimetableResponse res = timetableService.updateStatus(id, req, auth.getName());
        return ResponseEntity.ok(
                APIResponse.success("Timetable status updated successfully", res));
    }
    @GetMapping("/monthly_details	")
    public List<TrainMonthlyDetail>getMonthly(@RequestParam("start")LocalDateTime start,@RequestParam("end") LocalDateTime end){
    	return timetableRepository.timetableRepository(start,end);
    }
    
    
    
}