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
    
    @Autowired
    private CustomerRepository customerRepository;
    
    @Autowired
    private CourierRepository courierRepository;

    @Bean
    public CommandLineRunner initData() {
        return args -> {
            // Check if the database has required initial data
            // We'll check both users and categories to determine if initialization is needed
            boolean hasCategories = categoryRepository.count() > 0;
            boolean hasUsers = userRepository.count() > 0;
            boolean hasMenuItems = menuItemRepository.count() > 0;
            
            // Only skip initialization if we have all the necessary data
            if (hasCategories && hasUsers && hasMenuItems) {
                System.out.println("Database already contains complete data, skipping initialization");
                return;
            }
            
            // If we're missing any data, perform a clean initialization
            if (!hasCategories || !hasUsers || !hasMenuItems) {
                System.out.println("Database is missing some required data, performing initialization");
                
                // Clear existing data for a clean initialization
                menuItemRepository.deleteAll();
                categoryRepository.deleteAll();
                restaurantRepository.deleteAll();
                restaurantOwnerRepository.deleteAll();
                customerRepository.deleteAll();
                courierRepository.deleteAll();
                userRepository.deleteAll();
            }

            System.out.println("Initializing database with sample data...");

            // Create default users
            User adminUser = createUser("Default Admin", "admin", "admin@deepfeed.com", "admin123", UserRole.ADMIN);
            User ownerUser = createUser("Default Restaurant Owner", "owner", "owner@deepfeed.com", "owner123", UserRole.RESTAURANT_OWNER);
            User customerUser = createUser("Default Customer", "customer", "customer@deepfeed.com", "customer123", UserRole.CUSTOMER);
            User courierUser = createUser("Default Courier", "courier", "courier@deepfeed.com", "courier123", UserRole.COURIER);
            
            if (adminUser == null || ownerUser == null || customerUser == null || courierUser == null) {
                System.err.println("Failed to create default users");
                return;
            }
            
            // Create default customer
            Customer customer = new Customer();
            customer.setUser(customerUser);
            customer.setPhoneNumber("555-123-4567");
            customer.setAddress("123 Customer St, Customertown");
            customerRepository.save(customer);
            
            // Create default courier
            Courier courier = new Courier();
            courier.setUser(courierUser);
            courier.setPhoneNumber("555-987-6543");
            courier.setIsAvailable(true);
            courierRepository.save(courier);

            // Create a RestaurantOwner linked to the User
            RestaurantOwner owner = createRestaurantOwner(ownerUser, "555-123-4567", "123 Restaurant St, Foodville");
            if (owner == null) return;

            // Create a Restaurant linked to the RestaurantOwner
            Restaurant restaurant = createRestaurant(ownerUser.getId(), "DeepFeed Demo Restaurant", "123 Restaurant St, Foodville");
            if (restaurant == null) return;

            // Add the restaurant to the owner's list
            addRestaurantToOwner(owner, restaurant.getId());

            // Create Categories
            System.out.println("Creating categories...");
            Category burgers = createCategory("Burgers", "Delicious burger options", 1, restaurant.getId());
            Category sides = createCategory("Sides", "Perfect companions to your meal", 2, restaurant.getId());
            Category drinks = createCategory("Drinks", "Refreshing beverages", 3, restaurant.getId());
            Category desserts = createCategory("Desserts", "Sweet treats to finish your meal", 4, restaurant.getId());

            // Create some menu items for each category
            if (burgers != null) {
                System.out.println("Adding burger menu items...");
                createMenuItem("Classic Burger", "Beef patty with lettuce, tomato, and special sauce", 9.99f, 650, 
                              null, true, true, burgers.getId(), restaurant.getId());
                createMenuItem("Cheeseburger", "Classic burger with American cheese", 10.99f, 750, 
                              null, true, false, burgers.getId(), restaurant.getId());
                createMenuItem("Deluxe Burger", "Premium beef with bacon, cheese, and avocado", 14.99f, 950, 
                              null, true, true, burgers.getId(), restaurant.getId());
            }
            
            if (sides != null) {
                System.out.println("Adding sides menu items...");
                createMenuItem("French Fries", "Crispy golden fries", 3.99f, 400, 
                              null, true, false, sides.getId(), restaurant.getId());
                createMenuItem("Onion Rings", "Battered and fried onion rings", 4.99f, 450, 
                              null, true, false, sides.getId(), restaurant.getId());
            }
            
            if (drinks != null) {
                System.out.println("Adding drinks menu items...");
                createMenuItem("Soda", "Cola, Lemon-lime, or Root Beer", 2.49f, 200, 
                              null, true, false, drinks.getId(), restaurant.getId());
                createMenuItem("Milkshake", "Vanilla, Chocolate, or Strawberry", 5.99f, 650, 
                              null, true, true, drinks.getId(), restaurant.getId());
            }
            
            if (desserts != null) {
                System.out.println("Adding dessert menu items...");
                createMenuItem("Ice Cream", "Two scoops of vanilla ice cream", 3.99f, 350, 
                              null, true, false, desserts.getId(), restaurant.getId());
                createMenuItem("Chocolate Cake", "Rich chocolate cake with frosting", 6.99f, 550, 
                              null, true, false, desserts.getId(), restaurant.getId());
            }
            
            // Create some uncategorized items as well
            System.out.println("Adding uncategorized menu items...");
            createMenuItem("Daily Special", "Ask your server for today's special", 12.99f, null, 
                          null, true, false, null, restaurant.getId());
            createMenuItem("Seasonal Item", "Limited time offering", 8.99f, 400, 
                          null, true, true, null, restaurant.getId());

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
            if (categoryId != null) {
                menuItem.setCategory(categoryRepository.findById(categoryId).map(Category::getName).orElse("Unknown"));
            } else {
                menuItem.setCategory(null); // Explicitly set null for uncategorized items
            }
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