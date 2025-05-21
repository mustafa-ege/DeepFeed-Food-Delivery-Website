package com.deepfeed.backend.repository;

import com.deepfeed.backend.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    
    // Find all reviews for a specific restaurant
    List<Review> findByRestaurantId(Long restaurantId);
    
    // Find all reviews for a specific courier
    List<Review> findByCourierId(Long courierId);
    
    // Find all reviews by a specific customer
    List<Review> findByCustomerId(Long customerId);
    
    // Find all reviews for a specific order (should be at most 2 - one for restaurant, one for courier)
    List<Review> findByOrderOrderId(Long orderId);
    
    // Find a specific review for a restaurant in an order
    Optional<Review> findByOrderOrderIdAndRestaurantIsNotNull(Long orderId);
    
    // Find a specific review for a courier in an order
    Optional<Review> findByOrderOrderIdAndCourierIsNotNull(Long orderId);
    
    // Check if a customer has already reviewed a restaurant for a specific order
    boolean existsByOrderOrderIdAndRestaurantIsNotNull(Long orderId);
    
    // Check if a customer has already reviewed a courier for a specific order
    boolean existsByOrderOrderIdAndCourierIsNotNull(Long orderId);
} 