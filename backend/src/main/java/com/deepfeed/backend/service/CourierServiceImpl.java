package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.repository.UserRepository;

import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.repository.CourierRepository;
import com.deepfeed.backend.repository.OrderRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.sql.Timestamp;


@Service
public class CourierServiceImpl implements CourierService {

    @Autowired private CourierRepository courierRepository;
    @Autowired private OrderRepository orderRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private OrderService orderService;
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
    public Set<Courier> getCouriersByAvailabilityStatus(CourierAvailabilityStatus status) {
        return courierRepository.findByAvailabilityStatus(status);
    }

//    @Override
//    public Courier addDefaultCourier() {
//        User courierUser = userRepository.findByUsername("default_courier")
//                .orElseGet(() -> {
//                    User newUser = new User();
//                    newUser.setName("Default Courier");
//                    newUser.setUsername("default_courier");
//                    newUser.setEmail("default_courier@deepfeed.com");
//                    newUser.setPasswordHash("courier123");
//                    newUser.setRole(UserRole.COURIER);
//                    newUser.setCreatedAt(new Timestamp(System.currentTimeMillis()));
//
//                    return userRepository.save(newUser);
//                });
//
//        Courier courier = new Courier();
//        courier.setUser(courierUser);
//        courier.setVehicleDetails("Default vehicle details");
//        courier.setAverageRating(4.5);
//        courier.setPhoneNumber("555-123-1234");
//        courier.setAvailabilityStatus(CourierAvailabilityStatus.AVAILABLE);
//        courier.setLatitude(0.);
//        courier.setLongitude(0.);
//
//        return courierRepository.save(courier);
//    }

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
            return courierRepository.save(courier);
        }).orElse(null);
    }

    @Override
    public List<Order> getAvailableOrders(Long courierId) {
        return orderRepository.findByCourierIdAndOrderStatus(courierId, OrderStatus.READY_FOR_PICKUP);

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
    public Order rejectOrder(Long courierId, Long orderId) {
        // Retrieve the order
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found"));

        // Add the courier to the rejected couriers
        Courier courier = order.getCourier();
        if (courier == null || !courier.getId().equals(courierId)) {
            throw new IllegalStateException("Courier is not assigned to this order");
        }

        // Update order rejection details
        order.getRejectedCouriers().add(courier);  // Add courier to rejected couriers

        order.setCourier(null);  // Unassign the courier

//        order.setOrderStatus(OrderStatus.REJECTED); // Update status to rejected
        orderService.handleCourierRejection(orderId,courierId);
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
            if (status == OrderStatus.PICKED_UP) {
                order.setPickedUpAt(new Timestamp(System.currentTimeMillis()));
            } else if (status == OrderStatus.DELIVERED) {
                order.setDeliveredAt(new Timestamp(System.currentTimeMillis()));
            }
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

    @Override
    public List<Order> getAvailableOrdersWithETA(Long courierId) {
        List<Order> availableOrders = getAvailableOrders(courierId);
        
        // Calculate ETA for each order
        for (Order order : availableOrders) {
            if (order.getRestaurant() != null && 
                order.getDeliveryLatitude() != null && 
                order.getDeliveryLongitude() != null) {
                
                // Set a fixed ETA for testing
                order.setEta(15); // 15 minutes ETA for all orders
            }
        }
        
        return availableOrders;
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
