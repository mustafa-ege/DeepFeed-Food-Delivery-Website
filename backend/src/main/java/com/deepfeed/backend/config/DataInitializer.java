package com.deepfeed.backend.config;

import com.deepfeed.backend.model.*;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.ArrayList;
import java.sql.Timestamp;
import java.util.Arrays;

@Configuration
public class DataInitializer {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RestaurantOwnerRepository restaurantOwnerRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Bean
    public CommandLineRunner initData() {
        return args -> {
            // Check if the database has been initialized already
            if (menuItemRepository.count() > 0) {
                System.out.println("Database already contains data, skipping initialization");
                return;
            }

            User user = createUser("Restaurant Owner", "owner", "owner@deepfeed.com", "password", UserRole.RESTAURANT_OWNER);
            if (user == null) return;

            // Create a RestaurantOwner linked to the User
            RestaurantOwner owner = createRestaurantOwner(user, "555-123-4567", "123 Restaurant St, Foodville");
            if (owner == null) return;

            // Create a Restaurant linked to the RestaurantOwner
            Restaurant restaurant = createRestaurant(user.getId(), "DeepFeed Demo Restaurant", "123 Restaurant St, Foodville");
            if (restaurant == null) return;

            // Add the restaurant to the owner's list
            addRestaurantToOwner(owner, restaurant.getId());

            // Create Default Category first
            Category defaultCategory = createCategory("Default Category", "Default category for items", 0, restaurant.getId());
            if (defaultCategory == null) return;

            // Create Categories
            Category burgers = createCategory("Burgers", "Delicious burger options", 1, restaurant.getId());
            Category sides = createCategory("Sides", "Perfect companions to your meal", 2, restaurant.getId());
            Category drinks = createCategory("Drinks", "Refreshing beverages", 3, restaurant.getId());
            Category desserts = createCategory("Desserts", "Sweet treats to finish your meal", 4, restaurant.getId());

            System.out.println("Sample data has been initialized!");
        };
    }
    
    // Helper methods to handle null values and exceptions
    
    private User createUser(String name, String username, String email, String password, UserRole role) {
        try {
            User user = new User();
            user.setName(name);
            user.setUsername(username);
            user.setEmail(email);
            user.setPasswordHash(password);
            user.setRole(role);
            user.setCreatedAt(new Timestamp(System.currentTimeMillis()));
            return userRepository.save(user);
        } catch (Exception e) {
            System.err.println("Error creating user: " + e.getMessage());
            return null;
        }
    }
    
    private RestaurantOwner createRestaurantOwner(User user, String phoneNumber, String address) {
        try {
            RestaurantOwner owner = new RestaurantOwner();
            owner.setUser(user);
            owner.setPhoneNumber(phoneNumber);
            owner.setAddress(address);
            owner.setOwnedRestaurantIds(new ArrayList<>());
            return restaurantOwnerRepository.save(owner);
        } catch (Exception e) {
            System.err.println("Error creating restaurant owner: " + e.getMessage());
            return null;
        }
    }
    
    private Restaurant createRestaurant(Long userId, String name, String address) {
        try {
            Restaurant restaurant = new Restaurant();
            restaurant.setName(name);
            restaurant.setAddress(address);
            restaurant.setContactInfo("555-123-4567");
            restaurant.setDescription("A demo restaurant for testing the DeepFeed application");
            restaurant.setUserId(userId);
            restaurant.setStatus("ACTIVE");
            restaurant.setCuisineType("American, Burgers");
            restaurant.setDeliveryRange(10);
            restaurant.setBusinessHours("Mon-Fri: 10AM-10PM, Sat-Sun: 11AM-11PM");
            return restaurantRepository.save(restaurant);
        } catch (Exception e) {
            System.err.println("Error creating restaurant: " + e.getMessage());
            return null;
        }
    }
    
    private void addRestaurantToOwner(RestaurantOwner owner, Long restaurantId) {
        try {
            owner.getOwnedRestaurantIds().add(restaurantId);
            restaurantOwnerRepository.save(owner);
        } catch (Exception e) {
            System.err.println("Error adding restaurant to owner: " + e.getMessage());
        }
    }
    
    private Category createCategory(String name, String description, int displayOrder, Long restaurantId) {
        try {
            Category category = new Category();
            category.setName(name);
            category.setDescription(description);
            category.setDisplayOrder(displayOrder);
            category.setRestaurantId(restaurantId);
            return categoryRepository.save(category);
        } catch (Exception e) {
            System.err.println("Error creating category: " + e.getMessage());
            return null;
        }
    }
    
    private MenuItem createMenuItem(String name, String description, Float price, Integer calories, 
                                   String imageUrl, Boolean available, Boolean isPopular, 
                                   Long categoryId, Long restaurantId) {
        try {
            MenuItem menuItem = new MenuItem();
            menuItem.setName(name);
            menuItem.setDescription(description);
            menuItem.setPrice(price);
            menuItem.setCalories(calories);
            menuItem.setImageUrl(imageUrl);
            menuItem.setIsAvailable(available);
            menuItem.setIsPopular(isPopular);
            menuItem.setCategoryId(categoryId);
            menuItem.setCategory(categoryRepository.findById(categoryId).map(Category::getName).orElse("Unknown"));
            menuItem.setRestaurantId(restaurantId);
            menuItem.setUserId(1L);
            
            // Set timestamps
            Timestamp now = new Timestamp(System.currentTimeMillis());
            menuItem.setCreatedAt(now);
            menuItem.setUpdatedAt(now);
            
            return menuItemRepository.save(menuItem);
        } catch (Exception e) {
            System.err.println("Error creating menu item: " + e.getMessage());
            return null;
        }
    }
} 