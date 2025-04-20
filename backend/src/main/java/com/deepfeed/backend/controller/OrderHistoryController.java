package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.repository.OrderRepository;
import com.deepfeed.backend.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders/history")
@RequiredArgsConstructor
public class OrderHistoryController {

    private final OrderRepository orderRepository;
    private final OrderService orderService;

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<Order>> getCustomerOrderHistory(@PathVariable Long customerId) {
        List<Order> orders = orderService.getOrdersByCustomer(customerId);
        return ResponseEntity.ok(orders);
    }

    @GetMapping("/restaurant/{restaurantId}")
    public ResponseEntity<List<Order>> getRestaurantOrderHistory(@PathVariable Long restaurantId) {
        List<Order> orders = orderRepository.findByRestaurantId(restaurantId);
        return ResponseEntity.ok(orders);
    }
} 