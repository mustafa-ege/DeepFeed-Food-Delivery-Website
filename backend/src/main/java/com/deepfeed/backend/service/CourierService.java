package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.model.enums.OrderStatus;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

public interface CourierService {
    Optional<Courier> getCourierById(Long id);

    @Transactional
    Courier addCourier(Courier courier);

    @Transactional
    Courier updateCourier(Courier courier);

    List<Courier> getAllCouriers();

    void deleteCourier(Long id);

    List<Courier> getCouriersByAvailabilityStatus(CourierAvailabilityStatus status);

    Courier addDefaultCourier();

    Courier updateAvailability(Long id, CourierAvailabilityStatus availabilityStatus);

    Courier updateLocation(Long id, String location);

    List<Order> getAvailableOrders(Long courierId);

    @Transactional
    Order acceptOrder(Long courierId, Long orderId);

    @Transactional
    Order updateOrderStatus(Long courierId, Long orderId, OrderStatus status);

    default boolean isValidStatusTransition(OrderStatus current, OrderStatus next) {
        return switch (current) {
            case ASSIGNED_TO_COURIER -> next == OrderStatus.PICKED_UP;
            case PICKED_UP -> next == OrderStatus.DELIVERED;
            default -> false;
        };
    }

    @Transactional
    boolean registerToRestaurant(Long courierId, Restaurant restaurant);
}
