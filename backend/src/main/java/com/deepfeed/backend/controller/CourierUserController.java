package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.Customer;
import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.model.dto.CourierAvailabilityStatusDTO;
import com.deepfeed.backend.model.dto.OrderStatusUpdateDTO;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.service.CourierService;
import com.deepfeed.backend.service.OrderService;
import com.deepfeed.backend.service.RestaurantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;

@RestController
@RequestMapping("/api/courier")
public class CourierUserController {

    @Autowired
    private CourierService courierService;

    @Autowired
    private OrderService orderService;


    @Autowired
    private RestaurantService restaurantService;

    // Get courier profile by ID
    @GetMapping("/{courierId}")
    public ResponseEntity<Courier> getCourierProfile(@PathVariable Long courierId) {
        Optional<Courier> courierOptional = courierService.getCourierById(courierId);
        return courierOptional.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }
    // Get customer by user ID
    @GetMapping("/by-user/{userId}")
    public ResponseEntity<Courier> getCourierByUserId(@PathVariable Long userId) {
        try {
            Optional<Courier> courier = courierService.getCourierByUserId(userId);
            return courier.map(ResponseEntity::ok)
                    .orElseGet(() -> ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }


    // Update courier availability (mark as Available/Unavailable)
    @PutMapping("/{courierId}/availability")
    public ResponseEntity<Courier> updateAvailability(@PathVariable Long courierId,
                                                      @RequestBody CourierAvailabilityStatusDTO availabilityStatusDTO) {
        CourierAvailabilityStatus availabilityStatus = availabilityStatusDTO.getAvailabilityStatus();
        Courier updatedCourier = courierService.updateAvailability(courierId, availabilityStatus);
        if (updatedCourier == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(updatedCourier);
    }

//    // Update courier location
//    @PutMapping("/{courierId}/location")
//    public ResponseEntity<Courier> updateLocation(@PathVariable Long courierId,
//                                                  @RequestBody CourierLocationUpdateDTO locationUpdateDTO) {
//        Courier updatedCourier = courierUserService.updateCourierLocation(courierId, locationUpdateDTO.getCurrentLocation());
//        if (updatedCourier == null) {
//            return ResponseEntity.notFound().build();
//        }
//        return ResponseEntity.ok(updatedCourier);
//    }


    // Accept an order
    @PutMapping("/{courierId}/orders/{orderId}/accept")
    public ResponseEntity<Order> acceptOrder(@PathVariable Long courierId, @PathVariable Long orderId) {
        Order acceptedOrder = courierService.acceptOrder(courierId, orderId);
        if (acceptedOrder == null) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(acceptedOrder);
    }

    // Reject an order
    @PatchMapping("/{courierId}/orders/{orderId}/reject")
    public ResponseEntity<Order> rejectOrder(@PathVariable Long courierId, @PathVariable Long orderId) {
        try {
            Order rejectedOrder = courierService.rejectOrder(courierId, orderId);
            return ResponseEntity.ok(rejectedOrder);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(null);
        }
    }

    // Update order status (PICKED_UP, DELIVERED, etc.)
    @PutMapping("/{courierId}/orders/{orderId}/status")
    public ResponseEntity<Order> updateOrderStatus(@PathVariable Long courierId,
                                                   @PathVariable Long orderId,
                                                   @RequestBody OrderStatusUpdateDTO statusUpdateDTO) {
        OrderStatus newStatus = statusUpdateDTO.getOrderStatus();
        Order updatedOrder = courierService.updateOrderStatus(courierId, orderId, newStatus);
        if (updatedOrder == null) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(updatedOrder);
    }
    // Get available orders for courier
    @GetMapping("/{courierId}/orders/available")
    public ResponseEntity<List<Order>> getAvailableOrders(@PathVariable Long courierId) {
        Optional<Courier> courierOptional = courierService.getCourierById(courierId);
        if (courierOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Courier courier = courierOptional.get();
        if (courier.getAvailabilityStatus() != CourierAvailabilityStatus.AVAILABLE) {
            return ResponseEntity.badRequest().build();
        }

        List<Order> availableOrders = courierService.getAvailableOrdersWithETA(courierId);
        return ResponseEntity.ok(availableOrders);
    }


    // Get courier's current orders
    @GetMapping("/{courierId}/orders/current")
    public ResponseEntity<List<Order>> getCurrentOrders(@PathVariable Long courierId) {
        try {
            Optional<Courier> courierOptional = courierService.getCourierById(courierId);
            if (courierOptional.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            Courier courier = courierOptional.get();
            Set<Restaurant> registeredRestaurants = courier.getRegisteredRestaurants();
            if (registeredRestaurants.isEmpty()) {
                return ResponseEntity.ok(List.of()); // Return empty list if no registered restaurants
            }
            
            // Get restaurant IDs
            List<Long> restaurantIds = registeredRestaurants.stream()
                    .map(Restaurant::getId)
                    .toList();
                    
            List<OrderStatus> currentStatuses = List.of(OrderStatus.ASSIGNED_TO_COURIER, OrderStatus.PICKED_UP);
            
            // Find orders that are assigned to this courier AND from restaurants the courier is registered with
            List<Order> currentOrders = orderService.getOrdersByCourierAndOrderStatuses(courierId, currentStatuses);
            
            // Filter to only include orders from restaurants the courier is registered with
            List<Order> filteredOrders = currentOrders.stream()
                    .filter(order -> restaurantIds.contains(order.getRestaurant().getId()))
                    .toList();
    
            return ResponseEntity.ok(filteredOrders);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @GetMapping("/{courierId}/orders/history")
    public ResponseEntity<List<Order>> getOrderHistory(@PathVariable Long courierId) {
        try {
            Optional<Courier> courierOptional = courierService.getCourierById(courierId);
            if (courierOptional.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            Courier courier = courierOptional.get();
            Set<Restaurant> registeredRestaurants = courier.getRegisteredRestaurants();
            if (registeredRestaurants.isEmpty()) {
                return ResponseEntity.ok(List.of()); // Return empty list if no registered restaurants
            }
            
            // Get restaurant IDs
            List<Long> restaurantIds = registeredRestaurants.stream()
                    .map(Restaurant::getId)
                    .toList();
    
            List<OrderStatus> historyStatuses = List.of(OrderStatus.DELIVERED);
            
            // Find delivered orders assigned to this courier
            List<Order> orderHistory = orderService.getOrdersByCourierAndOrderStatuses(courierId, historyStatuses);
            
            // Filter to only include orders from restaurants the courier is registered with
            List<Order> filteredHistory = orderHistory.stream()
                    .filter(order -> restaurantIds.contains(order.getRestaurant().getId()))
                    .toList();
    
            return ResponseEntity.ok(filteredHistory);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }


    @PostMapping("/{courierId}/register-restaurant/{restaurantId}")
    public ResponseEntity<String> registerCourierWithRestaurant(@PathVariable Long courierId,
                                                                @PathVariable Long restaurantId) {
        Optional<Restaurant> restaurantOptional = Optional.ofNullable(restaurantService.getRestaurantById(restaurantId));
        if (restaurantOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        // Check if courier already registered to this restaurant
        Optional<Courier> courierOptional = courierService.getCourierById(courierId);
        if (courierOptional.isPresent()) {
            Courier courier = courierOptional.get();
            if (courier.getRegisteredRestaurants().contains(restaurantOptional.get())) {
                return ResponseEntity.ok("Courier is already registered to this restaurant.");
            }
            
            // Check if courier has reached the limit
            if (courier.getRegisteredRestaurants().size() >= 10) {
                return ResponseEntity.badRequest().body("Courier has reached the maximum number of restaurant registrations (10).");
            }
        }

        boolean registered = courierService.registerToRestaurant(courierId, restaurantOptional.get());

        if (!registered) {
            return ResponseEntity.badRequest().body("Failed to register courier to restaurant. Please try again.");
        }

        return ResponseEntity.ok("Courier registered to restaurant successfully.");
    }

    @GetMapping("{courierId}/registered-restaurants")
    public ResponseEntity<List<Restaurant>> getRegisteredRestaurants(@PathVariable Long courierId) {
        Optional<Courier> courierOptional = courierService.getCourierById(courierId);
        if (courierOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Courier courier = courierOptional.get();
        List<Restaurant> registeredRestaurants = new ArrayList<>(courier.getRegisteredRestaurants());

        return ResponseEntity.ok(registeredRestaurants);
    }

}