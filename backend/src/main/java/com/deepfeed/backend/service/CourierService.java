package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.repository.CourierRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class CourierService {

    @Autowired
    private CourierRepository courierRepository;

    @Autowired
    public CourierService(CourierRepository courierRepository) {
        this.courierRepository = courierRepository;
    }

    public Courier addCourier(Courier courier) {
        return courierRepository.save(courier);
    }
    public List<Courier> getAllCouriers() {
        return courierRepository.findAll();
    }
    public Optional<Courier> getCourierById(Long id) {
        return courierRepository.findById(id);
    }

    public List<Courier> getCouriersByAvailabilityStatus(Courier.AvailabilityStatus availabilityStatus) {
        return courierRepository.findByAvailabilityStatus(availabilityStatus);
    }

    public Courier updateCourierAvailability(Long id, Courier.AvailabilityStatus availabilityStatus) {
        Optional<Courier> optionalCourier = courierRepository.findById(id);
        if (optionalCourier.isPresent()) {
            Courier courier = optionalCourier.get();
            courier.setAvailabilityStatus(availabilityStatus);
            return courierRepository.save(courier);
        }
        return null; // Or throw an exception if courier not found
    }

    // Create a default courier (for testing)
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