package com.railflow.assetservice.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class LocomotiveDTO {
    private Long id;
    private String locomotiveNumber;
    private String model;
    private Long yardId;
    private Long slotId;
    private String trackNumber;
    private int position;
}