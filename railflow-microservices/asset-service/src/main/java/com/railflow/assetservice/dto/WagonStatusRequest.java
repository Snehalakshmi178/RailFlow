package com.railflow.assetservice.dto;

import com.railflow.assetservice.enums.AssetOperationalStatus;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class WagonStatusRequest {
    @NotNull private AssetOperationalStatus status;

	
    
    
}
