package com.railflow.cargoservice.dto;

import com.railflow.cargoservice.enums.TrainStatus;

import lombok.Data;

@Data
public class TrainInfo {
	private Long id;
    private String number;
    private String operator;
    private String origin;
    private String destination;
    private TrainStatus status;

}
