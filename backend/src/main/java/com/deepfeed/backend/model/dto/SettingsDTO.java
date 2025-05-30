package com.deepfeed.backend.model.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SettingsDTO {
    private String siteName;
    private String contactEmail;
    private String supportPhone;
    private String deliveryFee; // String for frontend compatibility
    private String minOrderAmount; // String for frontend compatibility
    private Boolean maintenanceMode;
    private String ratingTimeWindow; // String for frontend compatibility
    private String refundTimeWindow; // String for frontend compatibility
} 