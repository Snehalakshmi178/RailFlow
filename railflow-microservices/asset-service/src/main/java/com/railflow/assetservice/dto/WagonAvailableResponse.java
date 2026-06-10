package com.railflow.assetservice.dto;

import com.railflow.assetservice.enums.WagonType;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class WagonAvailableResponse {
	private Long wagonId;
	private String serialNumber;
	private WagonType wagonType;
	private Long currentYardId;
	private Long currentSoltId;
	
	

}
