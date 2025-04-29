package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.repository.UserRepository;

import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.repository.CourierRepository;
import com.deepfeed.backend.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;

import java.util.Collections;
import java.util.List;
import java.util.Optional;


@Service
public class CourierServiceImpl implements CourierService {

    @Autowired private CourierRepository courierRepository;
    @Autowired private OrderRepository orderRepository;
    @Autowired private UserRepository userRepository;

    @Override
    public Optional<Courier> getCourierById(Long id) {
        return courierRepository.findById(id);
    }

    @Override
    @Transactional
    public Courier addCourier(Courier courier) {
        return courierRepository.save(courier);
    }

    @Override
    @Transactional
    public Courier updateCourier(Courier courier) {
        if (courierRepository.existsById(courier.getId())) {
            return courierRepository.save(courier);
        }
        return null;
    }

    // --- Admin-specific methods ---

    @Override
    public List<Courier> getAllCouriers() {
        return courierRepository.findAll();
    }

    @Override
    public void deleteCourier(Long id) {
        courierRepository.deleteById(id);
    }

    @Override
    public List<Courier> getCouriersByAvailabilityStatus(CourierAvailabilityStatus status) {
        return courierRepository.findByAvailabilityStatus(status);
    }

    @Override
    public Courier addDefaultCourier() {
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
        courier.setAvailabilityStatus(CourierAvailabilityStatus.AVAILABLE);
        return courierRepository.save(courier);
    }

    // --- Courier-specific methods ---

    @Override
    public Courier updateAvailability(Long id, CourierAvailabilityStatus availabilityStatus) {
        return courierRepository.findById(id).map(courier -> {
            courier.setAvailabilityStatus(availabilityStatus);
            return courierRepository.save(courier);
        }).orElse(null);
    }

    @Override
    public Courier updateLocation(Long id, String location) {
        return courierRepository.findById(id).map(courier -> {
            courier.setCurrentLocation(location);
            return courierRepository.save(courier);
        }).orElse(null);
    }

    @Override
    public List<Order> getAvailableOrders(Long courierId) {
        return courierRepository.findById(courierId)
                .filter(c -> c.getAvailabilityStatus() == CourierAvailabilityStatus.AVAILABLE)
                .map(c -> orderRepository.findByOrderStatus(OrderStatus.READY_FOR_PICKUP))
                .orElse(Collections.emptyList());
    }

    @Override
    @Transactional
    public Order acceptOrder(Long courierId, Long orderId) {
        Optional<Courier> courierOptional = courierRepository.findById(courierId);
        Optional<Order> orderOptional = orderRepository.findById(orderId);

        if (courierOptional.isEmpty() || orderOptional.isEmpty()) return null;

        Courier courier = courierOptional.get();
        Order order = orderOptional.get();

        if (courier.getAvailabilityStatus() != CourierAvailabilityStatus.AVAILABLE ||
                order.getOrderStatus() != OrderStatus.READY_FOR_PICKUP) {
            return null;
        }

        order.setCourier(courier);
        order.setOrderStatus(OrderStatus.ASSIGNED_TO_COURIER);
        return orderRepository.save(order);
    }

    @Override
    @Transactional
    public Order updateOrderStatus(Long courierId, Long orderId, OrderStatus status) {
        return orderRepository.findById(orderId).filter(order ->
                order.getCourier() != null &&
                        order.getCourier().getId().equals(courierId) &&
                        isValidStatusTransition(order.getOrderStatus(), status)
        ).map(order -> {
            order.setOrderStatus(status);
            return orderRepository.save(order);
        }).orElse(null);
    }

    @Override
    @Transactional
    public boolean registerToRestaurant(Long courierId, Restaurant restaurant) {
        return courierRepository.findById(courierId).map(courier -> {
            boolean added = courier.addRestaurant(restaurant);
            if (added) courierRepository.save(courier);
            return added;
        }).orElse(false);
    }

    //    @Override
//    public List<Order> getCurrentOrdersForCourier(Long courierId) {
//        return orderRepository.findCurrentOrdersByCourier(courierId);
//    }
//
//    @Override
//    public List<Order> getOrderHistoryForCourier(Long courierId) {
//        return orderRepository.findCompletedOrdersByCourier(courierId);
//    }
}
