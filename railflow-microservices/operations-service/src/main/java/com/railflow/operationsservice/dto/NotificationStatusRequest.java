package com.railflow.operationsservice.dto;

import com.railflow.operationsservice.enums.NotificationStatus;

import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@NoArgsConstructor
public class NotificationStatusRequest {

    @NotNull(message = "Status is required")
    private NotificationStatus status;

    
}
