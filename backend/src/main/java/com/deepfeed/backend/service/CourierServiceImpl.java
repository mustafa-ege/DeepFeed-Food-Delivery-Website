package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.repository.CourierRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CourierServiceImpl implements CourierService {

    @Autowired
    private CourierRepository courierRepository;

    @Autowired
    public CourierServiceImpl(CourierRepository courierRepository) {
        this.courierRepository = courierRepository;
    }

    @Override
    public Courier addCourier(Courier courier) {
        return courierRepository.save(courier);
    }
    @Override
    public List<Courier> getAllCouriers() {
        return courierRepository.findAll();
    }
    @Override
    public Optional<Courier> getCourierById(Long id) {
        return courierRepository.findById(id);
    }

    @Override
    public List<Courier> getCouriersByAvailabilityStatus(CourierAvailabilityStatus availabilityStatus) {
        return courierRepository.findByAvailabilityStatus(availabilityStatus);
    }

    @Override
    public Courier updateCourierAvailability(Long id, CourierAvailabilityStatus availabilityStatus) {
        Optional<Courier> optionalCourier = courierRepository.findById(id);
        if (optionalCourier.isPresent()) {
            Courier courier = optionalCourier.get();
            courier.setAvailabilityStatus(availabilityStatus);
            return courierRepository.save(courier);
        }
        return null; // Or throw an exception if courier not found
    }

    // Create a default courier (for testing)
    @Override
    public Courier addDefaultCourier() {
        Courier courier = new Courier();

        // Set mandatory fields
        courier.setVehicleDetails("Default vehicle details");
        courier.setAverageRating(4.5); // Default rating
        courier.setCurrentLocation("Not set"); // Default location

//        courier.setAvailabilityStatus(Courier.AvailabilityStatus.AVAILABLE);
//
//        // Set timestamps
//        LocalDateTime now = new java.sql.Timestamp(System.currentTimeMillis());
//        courier.setCreatedAt(now);

        // Save the courier to the repository
        return courierRepository.save(courier);
    }




}