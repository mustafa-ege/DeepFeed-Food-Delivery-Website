package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.service.OrderService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping("/place")
    public ResponseEntity<Order> placeOrder(
            @RequestParam Long customerId,
            @RequestParam String deliveryAddress
    ) {
        return ResponseEntity.ok(orderService.placeOrderFromCart(customerId, deliveryAddress));
    }

    @GetMapping("/by-customer/{customerId}")
    public ResponseEntity<List<Order>> getOrdersByCustomer(@PathVariable Long customerId) {
        return ResponseEntity.ok(orderService.getOrdersByCustomer(customerId));
    }

    @GetMapping("/{orderId}")
    public ResponseEntity<Order> getOrderById(@PathVariable Long orderId) {
        return ResponseEntity.ok(orderService.getOrderById(orderId));
    }

    @PatchMapping("/{orderId}/status")
    public ResponseEntity<?> updateStatus(
            @PathVariable Long orderId,
            @RequestParam OrderStatus newStatus,
            @RequestParam(required = false) String notes
    ) {
        try {
            Order updatedOrder = orderService.updateOrderStatus(orderId, newStatus, notes);
            return ResponseEntity.ok(updatedOrder);
        } catch (IllegalStateException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (EntityNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
        }
    }

    /**
     * Get all orders for restaurants owned by a specific restaurant owner.
     * 
     * @param ownerUserId The USER ID of the restaurant owner (not the owner ID)
     * @return List of orders for all restaurants owned by this owner
     */
    @GetMapping("/by-restaurant-owner/{ownerUserId}")
    public ResponseEntity<List<Order>> getOrdersByRestaurantOwner(@PathVariable Long ownerUserId) {
        return ResponseEntity.ok(orderService.getOrdersByRestaurantOwner(ownerUserId));
    }

}
