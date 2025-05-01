package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

public interface AdminCourierService {
    @Transactional
    Courier addCourier(Courier courier);

    List<Courier> getAllCouriers();

    Optional<Courier> getCourierById(Long id);

    Optional<Courier> getCourierByUserId(Long userId);

    @Transactional
    Courier updateCourier(Courier courier);

    @Transactional
    void deleteCourier(Long id);

    List<Courier> getCouriersByAvailabilityStatus(CourierAvailabilityStatus availabilityStatus);

    @Transactional
    Courier addDefaultCourier();

}
