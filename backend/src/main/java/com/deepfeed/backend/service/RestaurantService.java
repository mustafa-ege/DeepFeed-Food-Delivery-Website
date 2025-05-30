package com.deepfeed.backend.service;

import com.deepfeed.backend.model.MenuItem;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.model.RestaurantOwner;
import com.deepfeed.backend.model.Review;
import com.deepfeed.backend.repository.MenuItemRepository;
import com.deepfeed.backend.repository.RestaurantRepository;
import com.deepfeed.backend.repository.ReviewRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class RestaurantService {

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private RestaurantOwnerService ownerService;

    @Autowired
    private ReviewRepository reviewRepository;

    // Create a new restaurant
    public Restaurant addRestaurant(Restaurant restaurant) {
        // Ensure required fields have values to prevent constraint violations
        if (restaurant.getStatus() == null) {
            restaurant.setStatus("Active"); // Default status
        }
        
        if (restaurant.getUserId() == null) {
            restaurant.setUserId(1L); // Default user ID
        }
        
        return restaurantRepository.save(restaurant);
    }

    /**
     * Calculate trust score using an improved formula that balances quality and quantity:
     * Trust Score = Base Score + Review Bonus
     * Where:
     * - Base Score = (Average Rating / 5) * 6  (maps 1-5 stars to 1.2-6.0 base points)
     * - Review Bonus = min(log10(reviews) * 2, 4)  (adds 0-4 bonus points based on review count)
     * - Final score is capped at 10.0
     * 
     * This gives restaurants with higher ratings a solid foundation, while providing
     * meaningful bonuses for having more reviews without making it excessive.
     * 
     * @param averageRating The average rating of the restaurant (1-5 scale)
     * @param reviewCount The number of reviews for the restaurant
     * @return The calculated trust score (0-10 scale)
     */
    private double calculateTrustScore(double averageRating, int reviewCount) {
        if (reviewCount <= 0) {
            return 0.0; // No reviews means no trust score
        }
        
        // Base score from rating quality (1-5 stars mapped to 1.2-6.0 points)
        double baseScore = (averageRating / 5.0) * 6.0;
        
        // Review bonus based on logarithm of review count
        // Using log10 to make the scaling more reasonable
        // Cap the bonus at 4 points maximum
        double reviewBonus = Math.min(Math.log10(reviewCount) * 2.0, 4.0);
        
        // Combine base score and review bonus
        double finalScore = baseScore + reviewBonus;
        
        // Cap at 10.0 and ensure minimum of 0.0
        return Math.max(0.0, Math.min(finalScore, 10.0));
    }

    public List<Restaurant> getAllRestaurants() {
        List<Restaurant> restaurants = restaurantRepository.findAll();
        List<MenuItem> menuItems = menuItemRepository.findAll();

        Map<Long, List<MenuItem>> menuByRestaurant = menuItems.stream()
                .collect(Collectors.groupingBy(MenuItem::getRestaurantId));

        for (Restaurant r : restaurants) {
            List<MenuItem> items = menuByRestaurant.getOrDefault(r.getId(), Collections.emptyList());

            // Set calories
            r.setMinCalories(items.stream()
                    .map(MenuItem::getCalories)
                    .filter(Objects::nonNull)
                    .min(Integer::compareTo)
                    .orElse(null));

            r.setMaxCalories(items.stream()
                    .map(MenuItem::getCalories)
                    .filter(Objects::nonNull)
                    .max(Integer::compareTo)
                    .orElse(null));

            // Set dietary tags from allergens
            Set<String> tags = items.stream()
                    .map(MenuItem::getAllergens)
                    .filter(Objects::nonNull)
                    .flatMap(a -> Arrays.stream(a.split(",")))
                    .map(String::trim)
                    .map(String::toLowerCase)
                    .collect(Collectors.toSet());

            List<String> availableTags = new ArrayList<>();
            if (tags.contains("vegan")) availableTags.add("Vegan");
            if (tags.contains("gluten-free")) availableTags.add("Gluten-Free");

            r.setAvailableTags(availableTags);

            // Calculate dynamic trust score based on actual reviews
            List<Review> restaurantReviews = reviewRepository.findByRestaurantId(r.getId());
            int reviewCount = restaurantReviews.size();
            
            // Update review count
            r.setReviewCount(reviewCount);
            
            if (reviewCount > 0) {
                // Calculate average rating from reviews
                double averageRating = restaurantReviews.stream()
                        .mapToDouble(Review::getRating)
                        .average()
                        .orElse(0.0);
                
                // Update average rating
                r.setAverageRating((float) averageRating);
                
                // Calculate and set dynamic trust score
                double trustScore = calculateTrustScore(averageRating, reviewCount);
                r.setTrustScore(trustScore);
            } else {
                // No reviews - set defaults
                r.setAverageRating(0.0f);
                r.setTrustScore(0.0);
            }
        }

        return restaurants;
    }

    // Get a restaurant by ID
    public Restaurant getRestaurantById(Long id) {
        return restaurantRepository.findById(id).orElse(null);
    }

    // Update a restaurant
    public Restaurant updateRestaurant(Long id, Restaurant restaurantDetails) {
        Optional<Restaurant> optionalRestaurant = restaurantRepository.findById(id);
        
        if (optionalRestaurant.isPresent()) {
            Restaurant existingRestaurant = optionalRestaurant.get();
            
            // Update basic properties
            existingRestaurant.setName(restaurantDetails.getName());
            existingRestaurant.setAddress(restaurantDetails.getAddress());
            existingRestaurant.setContactInfo(restaurantDetails.getContactInfo());
            existingRestaurant.setDescription(restaurantDetails.getDescription());
            
            // Update new properties
            existingRestaurant.setPhoneNumber(restaurantDetails.getPhoneNumber());
            existingRestaurant.setCuisineType(restaurantDetails.getCuisineType());
            existingRestaurant.setDeliveryRange(restaurantDetails.getDeliveryRange());
            existingRestaurant.setBusinessHours(restaurantDetails.getBusinessHours());
            if (restaurantDetails.getStatus() != null) {
                existingRestaurant.setStatus(restaurantDetails.getStatus());
            }
            existingRestaurant.setAverageRating(restaurantDetails.getAverageRating());
            existingRestaurant.setCreatedAt(restaurantDetails.getCreatedAt());
            existingRestaurant.setTrustScore(restaurantDetails.getTrustScore());
            existingRestaurant.setTotalEarning(restaurantDetails.getTotalEarning());
            
            return restaurantRepository.save(existingRestaurant);
        }
        
        return null;
    }

    // Delete a restaurant
    public boolean deleteRestaurant(Long id) {
        Optional<Restaurant> optionalRestaurant = restaurantRepository.findById(id);
        
        if (optionalRestaurant.isPresent()) {
            restaurantRepository.deleteById(id);
            return true;
        }
        
        return false;
    }

    // Get restaurants by owner ID
    public List<Restaurant> getRestaurantsByOwnerId(Long userId) {
        System.out.println("Fetching restaurants for user ID: " + userId);
        try {
            // First get the restaurant owner by user ID
            RestaurantOwner owner = ownerService.getOwnerByUserId(userId);
            System.out.println("Found owner: " + owner.getOwnerId() + " for user ID: " + userId);
            
            // Then get the list of restaurant IDs owned by this owner
            List<Long> ownedRestaurantIds = owner.getOwnedRestaurantIds();
            System.out.println("Owner has " + ownedRestaurantIds.size() + " restaurants: " + ownedRestaurantIds);
            
            // Return the list of restaurant objects
            List<Restaurant> restaurants = restaurantRepository.findAllById(ownedRestaurantIds);
            System.out.println("Returning " + restaurants.size() + " restaurants for user ID: " + userId);
            return restaurants;
        } catch (EntityNotFoundException e) {
            // If the owner is not found, return an empty list
            System.out.println("Restaurant owner not found for user ID: " + userId + ": " + e.getMessage());
            return java.util.Collections.emptyList();
        }
    }
}
