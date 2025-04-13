package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.repository.CourierRepository;
import com.deepfeed.backend.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class AdminCourierServiceImpl implements AdminCourierService {

    @Autowired
    private CourierRepository courierRepository;

    @Autowired
    private OrderRepository orderRepository;

    @Override
    @Transactional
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
    @Transactional
    public Courier updateCourier(Courier courier) {
        if (courierRepository.existsById(courier.getId())) {
            return courierRepository.save(courier);
        }
        return null;
    }

    @Override
    @Transactional
    public void deleteCourier(Long id) {
        courierRepository.deleteById(id);
    }

    @Override
    public List<Courier> getCouriersByAvailabilityStatus(CourierAvailabilityStatus availabilityStatus) {
        return courierRepository.findByAvailabilityStatus(availabilityStatus);
    }

    @Override
    @Transactional
    public Courier addDefaultCourier() {
        Courier courier = new Courier();
        courier.setVehicleDetails("Default vehicle details");
        courier.setAverageRating(4.5);
        courier.setCurrentLocation("Not set");
        return courierRepository.save(courier);
    }

}