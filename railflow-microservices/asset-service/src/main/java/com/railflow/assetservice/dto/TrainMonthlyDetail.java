package com.railflow.assetservice.dto;

import java.time.LocalDateTime;

public interface TrainMonthlyDetail {

	Long getId();
    Long getTrainId();
    String getPathCode();
    LocalDateTime getDepartureTime();
    LocalDateTime getArrivalTime();
    String getStatus();
    Long getTotalTrips();      // for count(*) over(...)
    Long getTripSequence();    // for row_number()
}
