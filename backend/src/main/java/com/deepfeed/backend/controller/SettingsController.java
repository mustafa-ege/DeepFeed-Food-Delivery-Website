package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.dto.SettingsDTO;
import com.deepfeed.backend.service.SettingsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settings")
@CrossOrigin(origins = "*")
public class SettingsController {

    @Autowired
    private SettingsService settingsService;

    /**
     * Get application settings
     * Available to all authenticated users
     */
    @GetMapping
    public ResponseEntity<SettingsDTO> getSettings() {
        try {
            SettingsDTO settings = settingsService.getSettings();
            return ResponseEntity.ok(settings);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Update application settings
     * Note: In production, add proper admin authorization check
     */
    @PutMapping
    public ResponseEntity<SettingsDTO> updateSettings(@RequestBody SettingsDTO settingsDTO) {
        try {
            SettingsDTO updatedSettings = settingsService.updateSettings(settingsDTO);
            return ResponseEntity.ok(updatedSettings);
        } catch (NumberFormatException e) {
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    /**
     * Get maintenance mode status specifically
     * Available to all users (including unauthenticated)
     */
    @GetMapping("/maintenance-mode")
    public ResponseEntity<Boolean> getMaintenanceMode() {
        try {
            Boolean maintenanceMode = settingsService.getMaintenanceMode();
            return ResponseEntity.ok(maintenanceMode);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
} 