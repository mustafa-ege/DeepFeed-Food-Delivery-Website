package com.deepfeed.backend.model.dto;

import com.deepfeed.backend.model.enums.OrderStatus;
import lombok.Data;

import java.time.Instant;

@Data
public class OrderStatusUpdateDTO {
    private OrderStatus orderStatus;
    private Instant pickedUpAt;
    private Instant deliveredAt;
}