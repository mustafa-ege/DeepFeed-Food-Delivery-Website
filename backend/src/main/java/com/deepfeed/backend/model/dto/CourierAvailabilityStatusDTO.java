package com.deepfeed.backend.model.dto;

import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import lombok.Getter;
import lombok.Setter;

@Setter
@Getter
public class CourierAvailabilityStatusDTO {

    // Getter and Setter
    private CourierAvailabilityStatus availabilityStatus;

    // Default constructor
    public CourierAvailabilityStatusDTO() {}

    // Constructor to initialize availabilityStatus
    public CourierAvailabilityStatusDTO(CourierAvailabilityStatus availabilityStatus) {
        this.availabilityStatus = availabilityStatus;
    }

}
