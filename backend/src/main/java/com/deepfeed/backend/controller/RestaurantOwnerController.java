package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.RestaurantOwner;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.service.OrderService;
import com.deepfeed.backend.service.RestaurantOwnerService;
import com.deepfeed.backend.service.RestaurantService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/restaurant-owners")
@RequiredArgsConstructor
public class RestaurantOwnerController {

    private final RestaurantOwnerService ownerService;
    private final RestaurantService restaurantService;
    private final OrderService orderService;

    @GetMapping("/{ownerId}")
    public ResponseEntity<RestaurantOwner> getOwnerById(@PathVariable Long ownerId) {
        try {
            RestaurantOwner owner = ownerService.getOwnerById(ownerId);
            return ResponseEntity.ok(owner);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<RestaurantOwner> getOwnerByUserId(@PathVariable Long userId) {
        try {
            RestaurantOwner owner = ownerService.getOwnerByUserId(userId);
            return ResponseEntity.ok(owner);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/register")
    public ResponseEntity<RestaurantOwner> registerOwner(
            @RequestParam Long userId,
            @RequestParam String phoneNumber,
            @RequestParam String address) {
        try {
            RestaurantOwner owner = ownerService.registerOwner(userId, phoneNumber, address);
            return ResponseEntity.status(HttpStatus.CREATED).body(owner);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{ownerId}")
    public ResponseEntity<RestaurantOwner> updateOwner(
            @PathVariable Long ownerId,
            @RequestParam String phoneNumber,
            @RequestParam String address) {
        try {
            RestaurantOwner owner = ownerService.updateOwnerDetails(ownerId, phoneNumber, address);
            return ResponseEntity.ok(owner);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/{ownerId}/restaurants/{restaurantId}")
    public ResponseEntity<RestaurantOwner> addRestaurantToOwner(
            @PathVariable Long ownerId,
            @PathVariable Long restaurantId) {
        try {
            RestaurantOwner owner = ownerService.addRestaurantToOwner(ownerId, restaurantId);
            return ResponseEntity.ok(owner);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/{ownerId}/restaurants/{restaurantId}")
    public ResponseEntity<RestaurantOwner> removeRestaurantFromOwner(
            @PathVariable Long ownerId,
            @PathVariable Long restaurantId) {
        try {
            RestaurantOwner owner = ownerService.removeRestaurantFromOwner(ownerId, restaurantId);
            return ResponseEntity.ok(owner);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/{ownerId}/restaurants")
    public ResponseEntity<Map<String, Object>> getOwnedRestaurants(@PathVariable Long ownerId) {
        try {
            List<Long> restaurantIds = ownerService.getOwnedRestaurantIds(ownerId);
            Map<String, Object> response = new HashMap<>();
            response.put("ownerId", ownerId);
            response.put("restaurantIds", restaurantIds);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
    
    // Get orders for all restaurants owned by a restaurant owner
    @GetMapping("/{ownerId}/orders")
    public ResponseEntity<List<Order>> getOrdersForOwner(@PathVariable Long ownerId) {
        try {
            // Get all restaurant IDs for this owner
            List<Long> restaurantIds = ownerService.getOwnedRestaurantIds(ownerId);
            
            if (restaurantIds.isEmpty()) {
                return ResponseEntity.ok(new ArrayList<>());
            }
            
            // Get orders for all restaurants
            List<Order> allOrders = new ArrayList<>();
            for (Long restaurantId : restaurantIds) {
                allOrders.addAll(orderService.getOrdersByRestaurantId(restaurantId));
            }
            
            return ResponseEntity.ok(allOrders);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
    
    // Update order status
    @PatchMapping("/orders/{orderId}/status")
    public ResponseEntity<Order> updateOrderStatus(
            @PathVariable Long orderId,
            @RequestParam OrderStatus newStatus,
            @RequestParam(required = false) String rejectionReason) {
        try {
            Order order = orderService.getOrderById(orderId);
            
            // Validate if the order status transition is valid
            if (newStatus == OrderStatus.CANCELLED && order.getOrderStatus() != OrderStatus.PENDING) {
                return ResponseEntity.badRequest().build();
            }
            
            // Update order with new status
            Order updatedOrder = orderService.updateOrderStatus(orderId, newStatus);
            
            // If the order is rejected, store the rejection reason
            if (newStatus == OrderStatus.CANCELLED && rejectionReason != null && !rejectionReason.isEmpty()) {
                updatedOrder.setSpecialInstructions("Rejection reason: " + rejectionReason);
                updatedOrder = orderService.updateOrder(updatedOrder);
            }
            
            return ResponseEntity.ok(updatedOrder);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
} 