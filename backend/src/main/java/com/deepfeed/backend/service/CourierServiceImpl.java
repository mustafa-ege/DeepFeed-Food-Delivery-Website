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
    @Autowired private OrderStatusNotificationService orderStatusNotificationService;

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
        // Fetch the courier
        Courier courier = courierRepository.findById(courierId)
                .orElseThrow(() -> new EntityNotFoundException("Courier not found"));
        
        // Get IDs of restaurants the courier is registered with
        Set<Restaurant> registeredRestaurants = courier.getRegisteredRestaurants();
        System.out.println("Courier " + courier.getId() + " has " + registeredRestaurants.size() + " registered restaurants");
        
        if (registeredRestaurants.isEmpty()) {
            System.out.println("No registered restaurants for courier " + courier.getId());
            return List.of(); // Return empty list if no registered restaurants
        }
        
        // Get restaurant IDs
        List<Long> restaurantIds = registeredRestaurants.stream()
                .map(Restaurant::getId)
                .toList();
        System.out.println("Courier " + courier.getId() + " restaurant IDs: " + restaurantIds);
        
        // Find orders with READY_FOR_PICKUP status from restaurants the courier is registered with
        List<Order> orders = orderRepository.findByRestaurantIdInAndOrderStatus(restaurantIds, OrderStatus.READY_FOR_PICKUP);
        System.out.println("Found " + orders.size() + " orders with READY_FOR_PICKUP status for courier " + courier.getId());
        return orders;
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

        // Store old status for notification
        OrderStatus oldStatus = order.getOrderStatus();
        
        // Update order status and assign courier
        order.setCourier(courier);
        order.setOrderStatus(OrderStatus.ASSIGNED_TO_COURIER);
        
        // Save the updated order
        Order savedOrder = orderRepository.save(order);
        
        // Send notification about the status change
        orderStatusNotificationService.sendOrderStatusChangeNotification(
            savedOrder, oldStatus, OrderStatus.ASSIGNED_TO_COURIER, 
            "Courier " + courier.getUser().getName() + " has accepted this order.");
            
        return savedOrder;
    }

    @Override
    @Transactional
    public Order rejectOrder(Long courierId, Long orderId) {
        try {
            // Retrieve the order
            Order order = orderRepository.findById(orderId)
                    .orElseThrow(() -> new EntityNotFoundException("Order not found with ID: " + orderId));
    
            // Verify the courier is assigned to this order
            Courier courier = courierRepository.findById(courierId)
                    .orElseThrow(() -> new EntityNotFoundException("Courier not found with ID: " + courierId));
                    
            // Check if this courier is actually assigned to this order
            if (order.getCourier() == null) {
                throw new IllegalStateException("No courier is assigned to this order");
            }
            
            if (!order.getCourier().getId().equals(courierId)) {
                throw new IllegalStateException("This courier (ID: " + courierId + ") is not assigned to this order");
            }
    
            // Update order: add to rejected couriers list
            order.getRejectedCouriers().add(courier);
            
            // Remove courier assignment
            order.setCourier(null);
            
            // Save these changes first
            orderRepository.save(order);
            
            // Now let order service handle the status change and notifications
            return orderService.handleCourierRejection(orderId, courierId);
        } catch (Exception e) {
            e.printStackTrace(); // Log the exception
            throw new RuntimeException("Failed to reject order: " + e.getMessage(), e);
        }
    }
    @Override
    @Transactional
    public Order updateOrderStatus(Long courierId, Long orderId, OrderStatus status) {
        return orderRepository.findById(orderId).filter(order ->
                order.getCourier() != null &&
                        order.getCourier().getId().equals(courierId) &&
                        isValidStatusTransition(order.getOrderStatus(), status)
        ).map(order -> {
            // Store the old status for notification
            OrderStatus oldStatus = order.getOrderStatus();
            
            order.setOrderStatus(status);
            if (status == OrderStatus.PICKED_UP) {
                order.setPickedUpAt(new Timestamp(System.currentTimeMillis()));
            } else if (status == OrderStatus.DELIVERED) {
                order.setDeliveredAt(new Timestamp(System.currentTimeMillis()));
            }
            
            // Save the order
            Order savedOrder = orderRepository.save(order);
            
            // Send notification about status change
            orderStatusNotificationService.sendOrderStatusChangeNotification(
                savedOrder, oldStatus, status, null);
                
            return savedOrder;
        }).orElse(null);
    }
    
    // Helper method to check if status transition is valid
    @Override
    public boolean isValidStatusTransition(OrderStatus currentStatus, OrderStatus newStatus) {
        // Simple validation - add more complex logic if needed
        return true;
    }

    @Override
    @Transactional
    public boolean registerToRestaurant(Long courierId, Restaurant restaurant) {
        System.out.println("Registering courier " + courierId + " to restaurant " + restaurant.getId() + " (" + restaurant.getName() + ")");
        
        Courier courier = courierRepository.findById(courierId)
                .orElseThrow(() -> new EntityNotFoundException("Courier not found"));
        
        System.out.println("Current registered restaurants for courier: " + 
            courier.getRegisteredRestaurants().stream()
                  .map(r -> r.getId() + " (" + r.getName() + ")")
                  .toList());
        
        // Try to add the restaurant
        boolean added = courier.addRestaurant(restaurant);
        
        if (added) {
            System.out.println("Successfully added restaurant " + restaurant.getId() + " to courier " + courierId);
            // Save the courier with the updated set of restaurants
            courierRepository.save(courier);
            
            // Log the updated list of restaurants
            System.out.println("Updated registered restaurants for courier: " + 
                courier.getRegisteredRestaurants().stream()
                      .map(r -> r.getId() + " (" + r.getName() + ")")
                      .toList());
            
            return true;
        } else {
            System.out.println("Failed to add restaurant " + restaurant.getId() + " to courier " + courierId + 
                " (already registered or limit reached)");
            return false;
        }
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
