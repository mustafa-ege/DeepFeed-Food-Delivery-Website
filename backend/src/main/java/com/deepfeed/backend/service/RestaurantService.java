package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.repository.RestaurantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class RestaurantService {

    @Autowired
    private RestaurantRepository restaurantRepository;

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

    // Get all restaurants
    public List<Restaurant> getAllRestaurants() {
        return restaurantRepository.findAll();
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
    
    // Add a default restaurant (for testing)
    public Restaurant addDefaultRestaurant() {
        Restaurant restaurant = new Restaurant();
        // Set mandatory fields
        restaurant.setName("Default Restaurant");
        restaurant.setStatus("Active"); // Default status
        restaurant.setUserId(1L); // Default user ID
        
        // Set optional fields with default values
        restaurant.setAddress("123 Main St, Anytown, USA");
        restaurant.setContactInfo("555-123-4567");
        restaurant.setDescription("A cozy restaurant with delicious food");
        restaurant.setPhoneNumber("555-123-4567");
        restaurant.setCuisineType("American");
        restaurant.setDeliveryRange(5);
        restaurant.setBusinessHours("Mon-Fri: 9AM-10PM, Sat-Sun: 10AM-11PM");
        restaurant.setAverageRating(4.5f);
        restaurant.setCreatedAt(new java.sql.Timestamp(System.currentTimeMillis()));
        restaurant.setTrustScore(85);
        restaurant.setTotalEarning(10000.0f);
        
        return restaurantRepository.save(restaurant);
    }
}
