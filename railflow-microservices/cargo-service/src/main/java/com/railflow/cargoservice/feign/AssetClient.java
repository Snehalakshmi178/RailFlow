package com.railflow.cargoservice.feign;

import java.util.List;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import com.railflow.cargoservice.dto.TimetableInfo;
import com.railflow.cargoservice.dto.TrainInfo;


@FeignClient(name = "asset-service")
public interface AssetClient {

    @GetMapping("/internal/timetables/{id}")
    TimetableInfo findTimetableById(@PathVariable("id") Long id);
    
    @GetMapping("/internal/timetables/by-route")
    List<TimetableInfo> findPublishedByRoute(
            @RequestParam("origin") String origin,
            @RequestParam("destination") String destination);
    /*While internal controller passes data,it serialize java->json and passess over the internet.
     * JSON is received from internal controller and jackson converts 
     * it to List<TimetableInfo> though internal controller returns 
    List<TimetableResponse>*/
    
    @GetMapping("/internal/trains/{id}")
    TrainInfo findTrainById(@PathVariable("id") Long id);
}
