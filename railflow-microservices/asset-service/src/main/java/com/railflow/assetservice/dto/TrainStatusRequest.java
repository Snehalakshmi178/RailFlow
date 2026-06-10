package com.railflow.assetservice.dto;

import com.railflow.assetservice.enums.TrainStatus;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class TrainStatusRequest {
    @NotNull private TrainStatus status;

	
    
}

