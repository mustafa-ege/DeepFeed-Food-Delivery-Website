package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.model.dto.CourierAvailabilityStatusDTO;
import com.deepfeed.backend.model.dto.OrderStatusUpdateDTO;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.repository.OrderRepository;
import com.deepfeed.backend.service.CourierService;
import com.deepfeed.backend.service.OrderService;
import com.deepfeed.backend.service.RestaurantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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
    private OrderRepository orderRepository;

    @Autowired
    private RestaurantService restaurantService;

    // Get courier profile by ID
    @GetMapping("/{courierId}")
    public ResponseEntity<Courier> getCourierProfile(@PathVariable Long courierId) {
        Optional<Courier> courierOptional = courierService.getCourierById(courierId);
        return courierOptional.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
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

        List<Order> availableOrders = courierService.getAvailableOrders(courierId);
        return ResponseEntity.ok(availableOrders);
    }

    // Accept an order
    @PutMapping("/{courierId}/orders/{orderId}/accept")
    public ResponseEntity<Order> acceptOrder(@PathVariable Long courierId, @PathVariable Long orderId) {
        Order acceptedOrder = courierService.acceptOrder(courierId, orderId);
        if (acceptedOrder == null) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.ok(acceptedOrder);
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

    // Get courier's current orders
    @GetMapping("/{courierId}/orders/current")
    public ResponseEntity<List<Order>> getCurrentOrders(@PathVariable Long courierId) {
        Optional<Courier> courierOptional = courierService.getCourierById(courierId);
        if (courierOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        // Find orders assigned to this courier that are in active states
        List<Order> currentOrders = orderRepository.findAll().stream()
            .filter(order -> order.getCourier() != null &&
                    order.getCourier().getId().equals(courierId) &&
                    (order.getOrderStatus() == OrderStatus.ASSIGNED_TO_COURIER ||
                     order.getOrderStatus() == OrderStatus.PICKED_UP))
            .toList();


        return ResponseEntity.ok(currentOrders);
    }

    // Get courier's order history
    @GetMapping("/{courierId}/orders/history")
    public ResponseEntity<List<Order>> getOrderHistory(@PathVariable Long courierId) {
        Optional<Courier> courierOptional = courierService.getCourierById(courierId);
        if (courierOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        // Find completed orders for this courier
        List<Order> orderHistory = orderRepository.findAll().stream()
            .filter(order -> order.getCourier() != null &&
                    order.getCourier().getId().equals(courierId) &&
                    order.getOrderStatus() == OrderStatus.DELIVERED)
            .toList();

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

//    @GetMapping("{courierId}/registered-restaurants")
//    public ResponseEntity<List<Restaurant>> getRegisteredRestaurants(@PathVariable Long courierId){
//        Optional<Courier> courierOptional = courierUserService.getCourierById(courierId);
//        if (courierOptional.isEmpty()) {
//            return ResponseEntity.notFound().build();
//        }
//        List<Order> registeredRestaurants = .findAll().stream()
//                .filter(order -> order.getCourier() != null &&
//                        order.getCourier().getId().equals(courierId) &&
//                        order.getOrderStatus() == OrderStatus.DELIVERED)
//                .toList();
//        return
//    }

}