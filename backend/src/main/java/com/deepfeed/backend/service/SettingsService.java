package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Settings;
import com.deepfeed.backend.model.dto.SettingsDTO;
import com.deepfeed.backend.repository.SettingsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class SettingsService {

    @Autowired
    private SettingsRepository settingsRepository;

    /**
     * Get application settings
     */
    public SettingsDTO getSettings() {
        Settings settings = settingsRepository.findFirstByOrderByIdAsc();
        if (settings == null) {
            // Create default settings if none exist
            settings = createDefaultSettings();
        }
        return convertToDTO(settings);
    }

    /**
     * Update application settings
     */
    public SettingsDTO updateSettings(SettingsDTO settingsDTO) {
        Settings settings = settingsRepository.findFirstByOrderByIdAsc();
        if (settings == null) {
            settings = new Settings();
        }

        // Update fields from DTO
        settings.setSiteName(settingsDTO.getSiteName());
        settings.setContactEmail(settingsDTO.getContactEmail());
        settings.setSupportPhone(settingsDTO.getSupportPhone());
        settings.setDeliveryFee(new BigDecimal(settingsDTO.getDeliveryFee()));
        settings.setMinOrderAmount(new BigDecimal(settingsDTO.getMinOrderAmount()));
        settings.setMaintenanceMode(settingsDTO.getMaintenanceMode());
        settings.setRatingTimeWindow(Integer.parseInt(settingsDTO.getRatingTimeWindow()));
        settings.setRefundTimeWindow(Integer.parseInt(settingsDTO.getRefundTimeWindow()));

        settings = settingsRepository.save(settings);
        return convertToDTO(settings);
    }

    /**
     * Get maintenance mode status specifically
     */
    public Boolean getMaintenanceMode() {
        Settings settings = settingsRepository.findFirstByOrderByIdAsc();
        if (settings == null) {
            return false; // Default to false if no settings exist
        }
        return settings.getMaintenanceMode();
    }

    /**
     * Create default settings if none exist
     */
    private Settings createDefaultSettings() {
        Settings settings = new Settings();
        settings.setSiteName("DeepFeed");
        settings.setContactEmail("admin@deepfeed.com");
        settings.setSupportPhone("+1 (555) 123-4567");
        settings.setDeliveryFee(new BigDecimal("4.99"));
        settings.setMinOrderAmount(new BigDecimal("10.00"));
        settings.setMaintenanceMode(false);
        settings.setRatingTimeWindow(24);
        settings.setRefundTimeWindow(60);
        
        return settingsRepository.save(settings);
    }

    /**
     * Convert Settings entity to DTO
     */
    private SettingsDTO convertToDTO(Settings settings) {
        SettingsDTO dto = new SettingsDTO();
        dto.setSiteName(settings.getSiteName());
        dto.setContactEmail(settings.getContactEmail());
        dto.setSupportPhone(settings.getSupportPhone());
        dto.setDeliveryFee(settings.getDeliveryFee().toString());
        dto.setMinOrderAmount(settings.getMinOrderAmount().toString());
        dto.setMaintenanceMode(settings.getMaintenanceMode());
        dto.setRatingTimeWindow(settings.getRatingTimeWindow().toString());
        dto.setRefundTimeWindow(settings.getRefundTimeWindow().toString());
        return dto;
    }
} 