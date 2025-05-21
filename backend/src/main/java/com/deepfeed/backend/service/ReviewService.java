package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Review;

import java.util.List;

public interface ReviewService {

    // Create a new review for a restaurant
    Review createRestaurantReview(Long customerId, Long orderId, Long restaurantId, Integer rating, String comment);
    
    // Create a new review for a courier
    Review createCourierReview(Long customerId, Long orderId, Long courierId, Integer rating, String comment);
    
    // Get a specific review by ID
    Review getReviewById(Long reviewId);
    
    // Get all reviews for a specific restaurant
    List<Review> getRestaurantReviews(Long restaurantId);
    
    // Get all reviews for a specific courier
    List<Review> getCourierReviews(Long courierId);
    
    // Get all reviews made by a specific customer
    List<Review> getCustomerReviews(Long customerId);
    
    // Get reviews for a specific order (both restaurant and courier)
    List<Review> getOrderReviews(Long orderId);
    
    // Check if a customer can review a restaurant for a specific order
    boolean canReviewRestaurant(Long customerId, Long orderId);
    
    // Check if a customer can review a courier for a specific order
    boolean canReviewCourier(Long customerId, Long orderId);
    
    // Delete a review (e.g., for moderation purposes)
    void deleteReview(Long reviewId);
    
    // Update an existing review (for admin/moderation purposes)
    Review updateReview(Long reviewId, Integer rating, String comment, Boolean isModerated);

} 