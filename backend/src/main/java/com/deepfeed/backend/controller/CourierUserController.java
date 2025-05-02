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

    @PatchMapping("/{courierId}/orders/{orderId}/reject")
    public ResponseEntity<Order> rejectOrder(@PathVariable Long courierId,
                                             @PathVariable Long orderId) {
//        try {
//            Order rejectedOrder = courierService.rejectOrder(courierId, orderId);
//            return ResponseEntity.ok(rejectedOrder);
//        } catch (EntityNotFoundException e) {
//            return ResponseEntity.notFound().build();
//        } catch (IllegalStateException e) {
//            return ResponseEntity.badRequest().body(null);  // Or return a custom error message
//        }
        Order rejectedOrder = courierService.rejectOrder(courierId, orderId);
        if (rejectedOrder == null) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(rejectedOrder);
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
        Optional<Courier> courierOptional = courierService.getCourierById(courierId);
        if (courierOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        List<OrderStatus> currentStatuses = List.of(OrderStatus.ASSIGNED_TO_COURIER, OrderStatus.PICKED_UP);
        List<Order> currentOrders = orderService.getOrdersByCourierAndOrderStatuses(courierId, currentStatuses);

        return ResponseEntity.ok(currentOrders);
    }

    @GetMapping("/{courierId}/orders/history")
    public ResponseEntity<List<Order>> getOrderHistory(@PathVariable Long courierId) {
        Optional<Courier> courierOptional = courierService.getCourierById(courierId);
        if (courierOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        List<OrderStatus> historyStatuses = List.of(OrderStatus.DELIVERED);
        List<Order> orderHistory = orderService.getOrdersByCourierAndOrderStatuses(courierId, historyStatuses);

        return ResponseEntity.ok(orderHistory);
    }


    @PostMapping("/{courierId}/register-restaurant/{restaurantId}")
    public ResponseEntity<String> registerCourierWithRestaurant(@PathVariable Long courierId,
                                                                @PathVariable Long restaurantId) {
        Optional<Restaurant> restaurantOptional = Optional.ofNullable(restaurantService.getRestaurantById(restaurantId));
        if (restaurantOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        boolean registered = courierService.registerToRestaurant(courierId, restaurantOptional.get());

        if (!registered) {
            return ResponseEntity.badRequest().body("Courier already registered to 5 restaurants or invalid data.");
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