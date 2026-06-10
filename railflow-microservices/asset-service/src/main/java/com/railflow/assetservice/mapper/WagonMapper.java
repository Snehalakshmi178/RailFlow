package com.railflow.assetservice.mapper;

import com.railflow.assetservice.dto.WagonRequest;
import com.railflow.assetservice.dto.WagonResponse;
import com.railflow.assetservice.enums.AssetOperationalStatus;
import com.railflow.assetservice.model.Wagon;
import org.springframework.stereotype.Component;

@Component
public class WagonMapper {

    // WagonRequest → Wagon entity
    public Wagon toEntity(WagonRequest req) {
        Wagon wagon = new Wagon();
        wagon.setType(req.getType());
        wagon.setCapacityTon(req.getCapacityTon());
        wagon.setSerialNumber(req.getSerialNumber());
        wagon.setStatus(AssetOperationalStatus.AVAILABLE);
        return wagon;
    }

    // Wagon entity → WagonResponse
    public WagonResponse toResponse(Wagon wagon) {
        return new WagonResponse(
            wagon.getId(),
            wagon.getType(),
            wagon.getCapacityTon(),
            wagon.getSerialNumber(),
            wagon.getStatus()
        );
    }
}