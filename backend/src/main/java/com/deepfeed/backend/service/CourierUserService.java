package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.model.enums.OrderStatus;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

public interface CourierUserService {
    Optional<Courier> getCourierById(Long id);

    @Transactional
    Courier addCourier(Courier courier);

    @Transactional
    Courier updateCourierAvailability(Long id, CourierAvailabilityStatus availabilityStatus);

    @Transactional
    Courier updateCourierLocation(Long id, String location);

    List<Order> getAvailableOrdersForCourier(Long courierId);

    @Transactional
    Order acceptOrder(Long courierId, Long orderId);

    @Transactional
    Order updateOrderStatus(Long courierId, Long orderId, OrderStatus status);

    @Transactional
    boolean registerCourierToRestaurant(Long courierId, Restaurant restaurant);

//    List<Order> getCurrentOrdersForCourier(Long courierId);
//
//    List<Order> getOrderHistoryForCourier(Long courierId);
}
