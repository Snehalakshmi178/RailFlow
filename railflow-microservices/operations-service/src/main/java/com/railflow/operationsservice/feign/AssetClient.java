package com.railflow.operationsservice.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

@FeignClient(name="asset-service")
public interface AssetClient {
	
	@PutMapping("/internal/wagons/{id}/status")
	public ResponseEntity<Void> updateWagonStatusInternal(@PathVariable("id") Long id,@RequestParam("status") String status);
	
	@PutMapping("/internal/locomotives/{id}/status")
	public ResponseEntity<Void> updateLocomotiveStatusInternal(@PathVariable("id") Long id,@RequestParam("status") String status);

}
