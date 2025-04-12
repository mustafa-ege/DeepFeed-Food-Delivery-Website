package com.deepfeed.backend.model;

import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Courier {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    private CourierAvailabilityStatus availabilityStatus;

    private String vehicleDetails;

    private double averageRating;

    private LocalDateTime createdAt;

    private String currentLocation;

    @PrePersist
    public void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.availabilityStatus = CourierAvailabilityStatus.UNAVAILABLE;
    }
}
