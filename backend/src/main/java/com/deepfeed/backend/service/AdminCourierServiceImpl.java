package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.repository.CourierRepository;
import com.deepfeed.backend.repository.OrderRepository;
import com.deepfeed.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

@Service
public class AdminCourierServiceImpl implements AdminCourierService {

    @Autowired
    private CourierRepository courierRepository;

    @Autowired
    private OrderRepository orderRepository;
    
    @Autowired
    private UserRepository userRepository;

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
    public Optional<Courier> getCourierByUserId(Long userId) {
        // Find the user first
        Optional<User> userOpt = userRepository.findById(userId);
        
        if (userOpt.isEmpty()) {
            return Optional.empty();
        }
        
        // Find courier by user
        return courierRepository.findByUser(userOpt.get());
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
        // First, find or create a user for the courier
        User courierUser = userRepository.findByUsername("default_courier")
            .orElseGet(() -> {
                User newUser = new User();
                newUser.setName("Default Courier");
                newUser.setUsername("default_courier");
                newUser.setEmail("default_courier@deepfeed.com");
                newUser.setPasswordHash("courier123");
                newUser.setRole(UserRole.COURIER);
                newUser.setCreatedAt(new Timestamp(System.currentTimeMillis()));
                return userRepository.save(newUser);
            });
        
        Courier courier = new Courier();
        courier.setUser(courierUser);
        courier.setVehicleDetails("Default vehicle details");
        courier.setAverageRating(4.5);
        courier.setCurrentLocation("Not set");
        courier.setPhoneNumber("555-123-1234");
        courier.setIsAvailable(true);
        return courierRepository.save(courier);
    }
}