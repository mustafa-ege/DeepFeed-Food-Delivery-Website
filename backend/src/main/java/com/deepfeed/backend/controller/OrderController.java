package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.dto.OrderConfirmationRequest;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.service.OrderService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.deepfeed.backend.model.Review;
import com.deepfeed.backend.repository.ReviewRepository;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    @Autowired
    private ReviewRepository reviewRepository;

    @PostMapping("/place-paid")
    public ResponseEntity<?> placePaidOrder(@RequestBody OrderConfirmationRequest request) {
        try {
            Order order = orderService.confirmPaidOrderFromCart(
                    request.customerId,
                    request.address,
                    request.paymentIntentId,
                    request.specialInstructions
            );
            return ResponseEntity.ok(order);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // For others that don't require payment logic
    // Used in demo1 and demo2
    /*@PostMapping("/place")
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
    }*/

    @PatchMapping("/{orderId}/status")
    public ResponseEntity<Order> updateStatus(
            @PathVariable Long orderId,
            @RequestParam OrderStatus newStatus,
            @RequestParam(required = false) String notes
    ) {
        return ResponseEntity.ok(orderService.updateOrderStatus(orderId, newStatus, notes));
    }

    @PostMapping("/{orderId}/refund")
    public ResponseEntity<?> refundOrder(@PathVariable Long orderId) {
        try {
            // Update order status to REFUNDED
            Order refundedOrder = orderService.updateOrderStatus(orderId, OrderStatus.REFUNDED, "Order refunded at customer request");
            return ResponseEntity.ok(refundedOrder);
        } catch (EntityNotFoundException e) {
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Failed to process refund: " + e.getMessage());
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

    @GetMapping("/by-customer/{customerId}/with-reviews")
    public ResponseEntity<List<Map<String, Object>>> getOrdersWithReviewInfo(@PathVariable Long customerId) {
        try {
            // First get all customer orders
            List<Order> customerOrders = orderService.getOrdersByCustomerId(customerId);
            List<Map<String, Object>> ordersWithReviews = new ArrayList<>();
            
            for (Order order : customerOrders) {
                Map<String, Object> orderData = new HashMap<>();
                // Copy basic order data
                orderData.put("order", order);
                
                // Only check review status for delivered orders
                if (order.getOrderStatus() == OrderStatus.DELIVERED) {
                    // Check if customer can review restaurant/courier
                    boolean canReviewRestaurant = !reviewRepository.existsByOrderOrderIdAndRestaurantIsNotNull(order.getOrderId());
                    boolean canReviewCourier = order.getCourier() != null && 
                                             !reviewRepository.existsByOrderOrderIdAndCourierIsNotNull(order.getOrderId());
                    
                    orderData.put("canReviewRestaurant", canReviewRestaurant);
                    orderData.put("canReviewCourier", canReviewCourier);
                    
                    // Get existing reviews for this order
                    List<Review> orderReviews = reviewRepository.findByOrderOrderId(order.getOrderId());
                    if (!orderReviews.isEmpty()) {
                        Review restaurantReview = orderReviews.stream()
                            .filter(r -> r.getReviewType() != null && r.getReviewType().equals("RESTAURANT"))
                            .findFirst().orElse(null);
                        
                        Review courierReview = orderReviews.stream()
                            .filter(r -> r.getReviewType() != null && r.getReviewType().equals("COURIER"))
                            .findFirst().orElse(null);
                        
                        if (restaurantReview != null) {
                            orderData.put("restaurantReview", restaurantReview);
                        }
                        
                        if (courierReview != null) {
                            orderData.put("courierReview", courierReview);
                        }
                    }
                }
                
                ordersWithReviews.add(orderData);
            }
            
            return ResponseEntity.ok(ordersWithReviews);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}
