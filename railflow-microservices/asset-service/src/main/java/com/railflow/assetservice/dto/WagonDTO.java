package com.railflow.assetservice.dto;

import com.railflow.assetservice.enums.WagonType;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class WagonDTO {
    private Long id;
    private String wagonNumber;
    private WagonType type;
    private Long yardId;
    private Long slotId;
    private String trackNumber;
    private int position;
   
}