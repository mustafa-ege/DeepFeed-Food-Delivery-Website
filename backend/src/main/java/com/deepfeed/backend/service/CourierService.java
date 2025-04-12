package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;

import java.util.List;
import java.util.Optional;

public interface CourierService {
    Courier addCourier(Courier courier);

    List<Courier> getAllCouriers();

    Optional<Courier> getCourierById(Long id);

    List<Courier> getCouriersByAvailabilityStatus(CourierAvailabilityStatus availabilityStatus);

    Courier updateCourierAvailability(Long id, CourierAvailabilityStatus availabilityStatus);

    // Create a default courier (for testing)
    Courier addDefaultCourier();
}
