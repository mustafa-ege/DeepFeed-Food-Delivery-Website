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

    public Restaurant addDefaultRestaurant() {
        Restaurant restaurant = new Restaurant();

        // Set mandatory fields
        restaurant.setName("Hacettepe University Dining Hall");
        restaurant.setAddressId(1); // You can keep this if it links to a relevant address
        restaurant.setStatus("Active");
        restaurant.setUserId(1L); // Assuming admin or default manager user

        // Set Hacettepe-specific details
        restaurant.setAddress("Hacettepe Üniversitesi, Beytepe Kampüsü, 06800 Çankaya/Ankara, Türkiye");
        restaurant.setContactInfo("0312 297 7000");
        restaurant.setDescription("Official campus dining hall of Hacettepe University offering a variety of affordable and nutritious meals for students and staff.");
        restaurant.setPhoneNumber("0312 297 7000");
        restaurant.setCuisineType("Turkish, Student Meals");
        restaurant.setDeliveryRange(3); // Typically close-campus range
        restaurant.setBusinessHours("Mon-Fri: 8AM-8PM, Sat-Sun: Closed");
        restaurant.setAverageRating(4.2f); // Hypothetical average
        restaurant.setCreatedAt(new java.sql.Timestamp(System.currentTimeMillis()));
        restaurant.setTrustScore(95);
        restaurant.setTotalEarning(25000.0f); // Optional/placeholder
        return restaurantRepository.save(restaurant);
    }

}
