package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.Review;
import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.repository.ReviewRepository;
import com.deepfeed.backend.repository.OrderRepository;
import com.deepfeed.backend.service.CourierService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

/**
 * Controller for handling public courier API endpoints
 * These endpoints are used by the frontend to display courier data
 */
@RestController
@RequestMapping("/api/couriers")
public class CouriersController {

    @Autowired
    private CourierService courierService;
    
    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private OrderRepository orderRepository;

    /**
     * Get courier by ID with correct review count and rating
     */
    @GetMapping("/{courierId}")
    public ResponseEntity<Courier> getCourierById(@PathVariable Long courierId) {
        Optional<Courier> courierOptional = courierService.getCourierById(courierId);
        
        if (courierOptional.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        
        Courier courier = courierOptional.get();
        
        // Ensure review count is accurate
        List<Review> reviews = reviewRepository.findByCourierId(courierId);
        
        // Update the courier's review count and rating based on actual reviews
        if (!reviews.isEmpty()) {
            int reviewCount = reviews.size();
            double totalRating = 0;
            
            for (Review review : reviews) {
                totalRating += review.getRating();
            }
            
            double averageRating = Math.round((totalRating / reviewCount) * 10) / 10.0;
            
            courier.setReviewCount(reviewCount);
            courier.setAverageRating(averageRating);
        }
        
        // Get total delivery count - find completed deliveries for this courier
        List<Order> deliveredOrders = orderRepository.findByCourierIdAndOrderStatus(
            courierId, OrderStatus.DELIVERED);
        
        // Set the total deliveries count
        courier.setTotalDeliveries(deliveredOrders.size());
        
        return ResponseEntity.ok(courier);
    }
} 