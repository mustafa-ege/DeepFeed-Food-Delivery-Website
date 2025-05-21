package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.Review;
import com.deepfeed.backend.model.dto.ReviewDTO;
import com.deepfeed.backend.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    public ResponseEntity<Review> createReview(@Valid @RequestBody ReviewDTO reviewDTO) {
        // Check that exactly one of restaurantId or courierId is provided
        if ((reviewDTO.getRestaurantId() == null && reviewDTO.getCourierId() == null) || 
            (reviewDTO.getRestaurantId() != null && reviewDTO.getCourierId() != null)) {
            return ResponseEntity.badRequest().build();
        }

        Review createdReview;
        if (reviewDTO.getRestaurantId() != null) {
            // Restaurant review
            createdReview = reviewService.createRestaurantReview(
                reviewDTO.getCustomerId(),
                reviewDTO.getOrderId(),
                reviewDTO.getRestaurantId(),
                reviewDTO.getRating(),
                reviewDTO.getComment()
            );
        } else {
            // Courier review
            createdReview = reviewService.createCourierReview(
                reviewDTO.getCustomerId(),
                reviewDTO.getOrderId(),
                reviewDTO.getCourierId(),
                reviewDTO.getRating(),
                reviewDTO.getComment()
            );
        }
        
        return ResponseEntity.status(HttpStatus.CREATED).body(createdReview);
    }

    @GetMapping("/{reviewId}")
    public ResponseEntity<Review> getReviewById(@PathVariable Long reviewId) {
        return ResponseEntity.ok(reviewService.getReviewById(reviewId));
    }

    @GetMapping("/restaurant/{restaurantId}")
    public ResponseEntity<List<Review>> getRestaurantReviews(@PathVariable Long restaurantId) {
        System.out.println("API: Fetching reviews for restaurant ID: " + restaurantId);
        List<Review> reviews = reviewService.getRestaurantReviews(restaurantId);
        System.out.println("Found " + reviews.size() + " reviews for restaurant ID: " + restaurantId);
        return ResponseEntity.ok(reviews);
    }

    @GetMapping("/courier/{courierId}")
    public ResponseEntity<List<Review>> getCourierReviews(@PathVariable Long courierId) {
        System.out.println("API: Fetching reviews for courier ID: " + courierId);
        List<Review> reviews = reviewService.getCourierReviews(courierId);
        System.out.println("Found " + reviews.size() + " reviews for courier ID: " + courierId);
        return ResponseEntity.ok(reviews);
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<Review>> getCustomerReviews(@PathVariable Long customerId) {
        return ResponseEntity.ok(reviewService.getCustomerReviews(customerId));
    }

    @GetMapping("/order/{orderId}")
    public ResponseEntity<List<Review>> getOrderReviews(@PathVariable Long orderId) {
        return ResponseEntity.ok(reviewService.getOrderReviews(orderId));
    }

    @GetMapping("/can-review")
    public ResponseEntity<Map<String, Boolean>> canReview(
            @RequestParam Long customerId, 
            @RequestParam Long orderId) {
        
        boolean canReviewRestaurant = reviewService.canReviewRestaurant(customerId, orderId);
        boolean canReviewCourier = reviewService.canReviewCourier(customerId, orderId);
        
        Map<String, Boolean> response = Map.of(
            "canReviewRestaurant", canReviewRestaurant,
            "canReviewCourier", canReviewCourier
        );
        
        return ResponseEntity.ok(response);
    }

    // Admin/moderator endpoints
    
    @DeleteMapping("/{reviewId}")
    public ResponseEntity<Void> deleteReview(@PathVariable Long reviewId) {
        reviewService.deleteReview(reviewId);
        return ResponseEntity.noContent().build();
    }
    
    @PutMapping("/{reviewId}")
    public ResponseEntity<Review> updateReview(
            @PathVariable Long reviewId,
            @RequestBody Map<String, Object> updates) {
        
        Integer rating = updates.containsKey("rating") ? 
                Integer.valueOf(updates.get("rating").toString()) : null;
        
        String comment = updates.containsKey("comment") ? 
                updates.get("comment").toString() : null;
        
        Boolean isModerated = updates.containsKey("isModerated") ? 
                Boolean.valueOf(updates.get("isModerated").toString()) : null;
        
        Review updatedReview = reviewService.updateReview(reviewId, rating, comment, isModerated);
        return ResponseEntity.ok(updatedReview);
    }
    
    // New endpoint for customers to edit their own reviews
    @PutMapping("/customer/{customerId}/edit/{reviewId}")
    public ResponseEntity<?> editCustomerReview(
            @PathVariable Long customerId,
            @PathVariable Long reviewId,
            @RequestBody Map<String, Object> updates) {
        
        // Get the review
        Review review = reviewService.getReviewById(reviewId);
        
        // Check if review belongs to customer
        if (!review.getCustomer().getId().equals(customerId)) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(Map.of("error", "You can only edit your own reviews"));
        }
        
        // Extract data from request
        Integer rating = updates.containsKey("rating") ? 
                Integer.valueOf(updates.get("rating").toString()) : null;
        
        String comment = updates.containsKey("comment") ? 
                updates.get("comment").toString() : null;
        
        // Update the review
        Review updatedReview = reviewService.updateReview(reviewId, rating, comment, null);
        
        return ResponseEntity.ok(updatedReview);
    }
} 