package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.model.RestaurantOwner;
import com.deepfeed.backend.repository.RestaurantRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class RestaurantService {

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private RestaurantOwnerService ownerService;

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
