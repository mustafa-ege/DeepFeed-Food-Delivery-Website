package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.repository.CourierRepository;
import com.deepfeed.backend.repository.OrderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.Optional;

@Service
public class CourierUserServiceImpl implements CourierUserService {

    @Autowired
    private CourierRepository courierRepository;

    @Autowired
    private OrderRepository orderRepository;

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
    public Courier updateCourierAvailability(Long id, CourierAvailabilityStatus availabilityStatus) {
        Optional<Courier> optionalCourier = courierRepository.findById(id);
        if (optionalCourier.isPresent()) {
            Courier courier = optionalCourier.get();
            courier.setAvailabilityStatus(availabilityStatus);
            return courierRepository.save(courier);
        }
        return null;
    }

    @Override
    @Transactional
    public Courier updateCourierLocation(Long id, String location) {
        Optional<Courier> optionalCourier = courierRepository.findById(id);
        if (optionalCourier.isPresent()) {
            Courier courier = optionalCourier.get();
            courier.setCurrentLocation(location);
            return courierRepository.save(courier);
        }
        return null;
    }

    @Override
    public List<Order> getAvailableOrdersForCourier(Long courierId) {
        Optional<Courier> courierOptional = courierRepository.findById(courierId);
        if (courierOptional.isEmpty() ||
                courierOptional.get().getAvailabilityStatus() != CourierAvailabilityStatus.AVAILABLE) {
            return Collections.emptyList();
        }

        return orderRepository.findByOrderStatus(OrderStatus.READY_FOR_PICKUP);
    }

    @Override
    @Transactional
    public Order acceptOrder(Long courierId, Long orderId) {
        Optional<Courier> courierOptional = courierRepository.findById(courierId);
        Optional<Order> orderOptional = orderRepository.findById(orderId);

        if (courierOptional.isEmpty() || orderOptional.isEmpty()) {
            return null;
        }

        Courier courier = courierOptional.get();
        Order order = orderOptional.get();

        // Validate courier is available
        if (courier.getAvailabilityStatus() != CourierAvailabilityStatus.AVAILABLE) {
            return null;
        }

        // Validate order is available for pickup
        if (order.getOrderStatus() != OrderStatus.READY_FOR_PICKUP) {
            return null;
        }

        // Assign order to courier
        order.setCourier(courier);
        order.setOrderStatus(OrderStatus.ASSIGNED_TO_COURIER);

        return orderRepository.save(order);
    }

    @Override
    @Transactional
    public Order updateOrderStatus(Long courierId, Long orderId, OrderStatus status) {
        Optional<Order> orderOptional = orderRepository.findById(orderId);

        if (orderOptional.isEmpty()) {
            return null;
        }

        Order order = orderOptional.get();

        // Verify this order belongs to this courier
        if (order.getCourier() == null || !order.getCourier().getId().equals(courierId)) {
            return null;
        }

        // Validate status transition
        if (!isValidStatusTransition(order.getOrderStatus(), status)) {
            return null;
        }

        order.setOrderStatus(status);

        return orderRepository.save(order);
    }

    private boolean isValidStatusTransition(OrderStatus currentStatus, OrderStatus newStatus) {
        // Implement status transition rules
        switch (currentStatus) {
            case ASSIGNED_TO_COURIER:
                return newStatus == OrderStatus.PICKED_UP;
            case PICKED_UP:
                return newStatus == OrderStatus.DELIVERED;
            default:
                return false;
        }
    }
    @Override

    @Transactional
    public boolean registerCourierToRestaurant(Long courierId, Restaurant restaurant) {
        Optional<Courier> optionalCourier = courierRepository.findById(courierId);

        if (optionalCourier.isEmpty()) {
            return false;
        }

        Courier courier = optionalCourier.get();
        boolean added = courier.addRestaurant(restaurant);

        if (!added) {
            return false; // Already registered to 5 restaurants
        }

        courierRepository.save(courier);
        return true;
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