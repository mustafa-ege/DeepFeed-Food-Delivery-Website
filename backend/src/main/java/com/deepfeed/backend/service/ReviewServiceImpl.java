package com.deepfeed.backend.service;

import com.deepfeed.backend.model.*;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.repository.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final CustomerRepository customerRepository;
    private final OrderRepository orderRepository;
    private final RestaurantRepository restaurantRepository;
    private final CourierRepository courierRepository;

    @Override
    @Transactional
    public Review createRestaurantReview(Long customerId, Long orderId, Long restaurantId, Integer rating, String comment) {
        // Fetch required entities
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new EntityNotFoundException("Customer not found"));
        
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found"));
        
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new EntityNotFoundException("Restaurant not found"));
        
        // Validate that this order belongs to this customer and restaurant
        if (!order.getCustomer().getId().equals(customerId)) {
            throw new IllegalArgumentException("This order does not belong to the specified customer");
        }
        
        if (!order.getRestaurant().getId().equals(restaurantId)) {
            throw new IllegalArgumentException("This order does not belong to the specified restaurant");
        }
        
        // Validate that the order is delivered
        if (order.getOrderStatus() != OrderStatus.DELIVERED) {
            throw new IllegalStateException("Reviews can only be submitted for delivered orders");
        }
        
        // Check if a review already exists
        if (reviewRepository.existsByOrderOrderIdAndRestaurantIsNotNull(orderId)) {
            throw new IllegalStateException("A restaurant review already exists for this order");
        }
        
        // Create and save the review
        Review review = new Review();
        review.setCustomer(customer);
        review.setOrder(order);
        review.setRestaurant(restaurant);
        review.setRating(rating);
        review.setComment(comment);
        review.setCreatedAt(new Timestamp(System.currentTimeMillis()));
        review.setReviewType("RESTAURANT");
        
        Review savedReview = reviewRepository.save(review);
        
        // UPDATE RESTAURANT DIRECTLY
        // Get current values
        int currentReviewCount = restaurant.getReviewCount();
        Float currentRating = restaurant.getAverageRating();
        
        // Calculate new average rating
        float newAverage;
        if (currentRating != null && currentReviewCount > 0) {
            // Calculate new weighted average
            float totalRatingPoints = currentRating * currentReviewCount;
            float newTotalPoints = totalRatingPoints + rating;
            newAverage = newTotalPoints / (currentReviewCount + 1);
        } else {
            newAverage = rating;
        }
        
        // Update restaurant
        restaurant.setReviewCount(currentReviewCount + 1);
        restaurant.setAverageRating(Math.round(newAverage * 10) / 10f);
        restaurantRepository.save(restaurant);
        
        return savedReview;
    }

    @Override
    @Transactional
    public Review createCourierReview(Long customerId, Long orderId, Long courierId, Integer rating, String comment) {
        // Fetch required entities
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new EntityNotFoundException("Customer not found"));
        
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found"));
        
        Courier courier = courierRepository.findById(courierId)
                .orElseThrow(() -> new EntityNotFoundException("Courier not found"));
        
        // Validate that this order belongs to this customer and was delivered by this courier
        if (!order.getCustomer().getId().equals(customerId)) {
            throw new IllegalArgumentException("This order does not belong to the specified customer");
        }
        
        if (order.getCourier() == null || !order.getCourier().getId().equals(courierId)) {
            throw new IllegalArgumentException("This order was not delivered by the specified courier");
        }
        
        // Validate that the order is delivered
        if (order.getOrderStatus() != OrderStatus.DELIVERED) {
            throw new IllegalStateException("Reviews can only be submitted for delivered orders");
        }
        
        // Check if a review already exists
        if (reviewRepository.existsByOrderOrderIdAndCourierIsNotNull(orderId)) {
            throw new IllegalStateException("A courier review already exists for this order");
        }
        
        // Create and save the review
        Review review = new Review();
        review.setCustomer(customer);
        review.setOrder(order);
        review.setCourier(courier);
        review.setRating(rating);
        review.setComment(comment);
        review.setCreatedAt(new Timestamp(System.currentTimeMillis()));
        review.setReviewType("COURIER");
        
        Review savedReview = reviewRepository.save(review);
        
        // UPDATE COURIER DIRECTLY
        // Get current values
        int currentReviewCount = courier.getReviewCount();
        double currentRating = courier.getAverageRating();
        
        // Calculate new average rating
        double newAverage;
        if (currentRating > 0 && currentReviewCount > 0) {
            // Calculate new weighted average
            double totalRatingPoints = currentRating * currentReviewCount;
            double newTotalPoints = totalRatingPoints + rating;
            newAverage = newTotalPoints / (currentReviewCount + 1);
        } else {
            newAverage = rating;
        }
        
        // Update courier
        courier.setReviewCount(currentReviewCount + 1);
        courier.setAverageRating(Math.round(newAverage * 10) / 10.0);
        courierRepository.save(courier);
        
        return savedReview;
    }

    @Override
    public Review getReviewById(Long reviewId) {
        return reviewRepository.findById(reviewId)
                .orElseThrow(() -> new EntityNotFoundException("Review not found"));
    }

    @Override
    public List<Review> getRestaurantReviews(Long restaurantId) {
        System.out.println("Service: Fetching reviews for restaurant ID: " + restaurantId);
        List<Review> reviews = reviewRepository.findByRestaurantId(restaurantId);
        System.out.println("Service: Found " + reviews.size() + " reviews");
        if (reviews.isEmpty()) {
            System.out.println("No reviews found for restaurant ID: " + restaurantId);
        } else {
            for (Review review : reviews) {
                System.out.println("Review ID: " + review.getId() + ", Rating: " + review.getRating() + ", Comment: " + review.getComment());
            }
        }
        return reviews;
    }

    @Override
    public List<Review> getCourierReviews(Long courierId) {
        System.out.println("Service: Fetching reviews for courier ID: " + courierId);
        List<Review> reviews = reviewRepository.findByCourierId(courierId);
        System.out.println("Service: Found " + reviews.size() + " reviews");
        if (reviews.isEmpty()) {
            System.out.println("No reviews found for courier ID: " + courierId);
        } else {
            for (Review review : reviews) {
                System.out.println("Review ID: " + review.getId() + ", Rating: " + review.getRating() + ", Comment: " + review.getComment());
            }
        }
        return reviews;
    }

    @Override
    public List<Review> getCustomerReviews(Long customerId) {
        return reviewRepository.findByCustomerId(customerId);
    }

    @Override
    public List<Review> getOrderReviews(Long orderId) {
        return reviewRepository.findByOrderOrderId(orderId);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean canReviewRestaurant(Long customerId, Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found"));
        
        // Check if order is delivered, belongs to the customer, and not yet reviewed
        return order.getOrderStatus() == OrderStatus.DELIVERED &&
               order.getCustomer().getId().equals(customerId) &&
               !reviewRepository.existsByOrderOrderIdAndRestaurantIsNotNull(orderId);
    }

    @Override
    @Transactional(readOnly = true)
    public boolean canReviewCourier(Long customerId, Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found"));
        
        // Check if order is delivered, belongs to the customer, was delivered by a courier, and not yet reviewed
        return order.getOrderStatus() == OrderStatus.DELIVERED &&
               order.getCustomer().getId().equals(customerId) &&
               order.getCourier() != null &&
               !reviewRepository.existsByOrderOrderIdAndCourierIsNotNull(orderId);
    }

    @Override
    @Transactional
    public void deleteReview(Long reviewId) {
        // Check if review exists
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new EntityNotFoundException("Review not found"));
        
        // Delete the review
        reviewRepository.delete(review);
        
        // If it was a restaurant review, update the restaurant's average rating
        if (review.getRestaurant() != null) {
            updateRestaurantAverageRating(review.getRestaurant().getId());
        }
        
        // If it was a courier review, update the courier's average rating
        if (review.getCourier() != null) {
            updateCourierAverageRating(review.getCourier().getId());
        }
    }

    @Override
    @Transactional
    public Review updateReview(Long reviewId, Integer rating, String comment, Boolean isModerated) {
        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new EntityNotFoundException("Review not found"));
        
        // Update fields if provided
        if (rating != null) {
            review.setRating(rating);
        }
        
        if (comment != null) {
            review.setComment(comment);
        }
        
        if (isModerated != null) {
            review.setIsModerated(isModerated);
        }
        
        Review updatedReview = reviewRepository.save(review);
        
        // If it's a restaurant review and rating changed, update the restaurant's average
        if (review.getRestaurant() != null && rating != null) {
            updateRestaurantAverageRating(review.getRestaurant().getId());
        }
        
        // If it's a courier review and rating changed, update the courier's average
        if (review.getCourier() != null && rating != null) {
            updateCourierAverageRating(review.getCourier().getId());
        }
        
        return updatedReview;
    }

    /**
     * Helper method to update a restaurant's average rating based on all reviews
     */
    private void updateRestaurantAverageRating(Long restaurantId) {
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new EntityNotFoundException("Restaurant not found"));
        
        List<Review> reviews = reviewRepository.findByRestaurantId(restaurantId);
        
        if (reviews.isEmpty()) {
            // If no reviews in database, don't change anything as the restaurant
            // already has initialized values
            return;
        } else {
            // Calculate average rating including pre-existing reviews
            float sum = 0;
            for (Review review : reviews) {
                sum += review.getRating();
            }
            
            // Get existing review count (already incremented in createRestaurantReview)
            int existingReviewCount = restaurant.getReviewCount();
            
            // Calculate weighted average - factor in the existing rating
            float average;
            if (existingReviewCount > reviews.size()) {
                // Calculate weighted average if we have pre-existing reviews
                int preExistingCount = existingReviewCount - reviews.size();
                float preExistingTotal = preExistingCount * restaurant.getAverageRating();
                average = (preExistingTotal + sum) / existingReviewCount;
            } else {
                // Otherwise just use the average of the actual reviews
                average = sum / reviews.size();
            }
            
            // Round to 1 decimal place for display purposes
            float roundedAvg = Math.round(average * 10) / 10f;
            restaurant.setAverageRating(roundedAvg);
        }
        
        restaurantRepository.save(restaurant);
    }
    
    /**
     * Helper method to update a courier's average rating based on all reviews
     */
    private void updateCourierAverageRating(Long courierId) {
        Courier courier = courierRepository.findById(courierId)
                .orElseThrow(() -> new EntityNotFoundException("Courier not found"));
        
        List<Review> reviews = reviewRepository.findByCourierId(courierId);
        
        if (reviews.isEmpty()) {
            // If no reviews, don't reset to 0 as the courier may have initialized values
            return;
        } else {
            // Calculate average rating including pre-existing reviews
            double sum = 0;
            for (Review review : reviews) {
                sum += review.getRating();
            }
            
            // Get existing review count (already incremented in createCourierReview)
            int existingReviewCount = courier.getReviewCount();
            
            // Calculate weighted average - factor in the existing rating
            double average;
            if (existingReviewCount > reviews.size()) {
                // Calculate weighted average if we have pre-existing reviews
                int preExistingCount = existingReviewCount - reviews.size();
                double preExistingTotal = preExistingCount * courier.getAverageRating();
                average = (preExistingTotal + sum) / existingReviewCount;
            } else {
                // Otherwise just use the average of the actual reviews
                average = sum / reviews.size();
            }
            
            // Round to 1 decimal place for display purposes
            double roundedAvg = Math.round(average * 10) / 10.0;
            courier.setAverageRating(roundedAvg);
        }
        
        courierRepository.save(courier);
    }
} 