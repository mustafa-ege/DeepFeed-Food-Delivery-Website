package com.deepfeed.backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class Courier {
    public enum AvailabilityStatus {
        AVAILABLE,
        UNAVAILABLE
    }
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Enumerated(EnumType.STRING)
    private AvailabilityStatus availabilityStatus;
    private String vehicleDetails;
    private double averageRating;
    private LocalDateTime createdAt;
    private String currentLocation;

    @PrePersist
    public void onCreate() {
        createdAt = LocalDateTime.now();
        availabilityStatus = AvailabilityStatus.UNAVAILABLE; // default
    }

    public Long getId() {
        return id;
    }
    public void setId(Long id) {
        this.id = id;
    }

    public AvailabilityStatus getAvailabilityStatus() {
        return availabilityStatus;
    }
    public void setAvailabilityStatus(AvailabilityStatus availabilityStatus) {
        this.availabilityStatus = availabilityStatus;
    }

    public String getVehicleDetails() {
        return vehicleDetails;
    }
    public void setVehicleDetails(String vehicleDetails) {
        this.vehicleDetails = vehicleDetails;
    }

    public double getAverageRating() {
        return averageRating;
    }
    public void setAverageRating(double averageRating) {
        this.averageRating = averageRating;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public String getCurrentLocation() {
        return currentLocation;
    }
    public void setCurrentLocation(String currentLocation) {
        this.currentLocation = currentLocation;
    }

}

