package com.deepfeed.backend.service;

import com.deepfeed.backend.model.MenuItem;
import com.deepfeed.backend.model.Category;
import com.deepfeed.backend.repository.MenuItemRepository;
import com.deepfeed.backend.repository.CategoryRepository;
import com.deepfeed.backend.repository.RestaurantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class MenuItemService {

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;
    
    @Autowired
    private CategoryRepository categoryRepository;

    // Create a new menu item
    public MenuItem addMenuItem(MenuItem menuItem) {
        // Validate that the restaurant exists
        if (menuItem.getRestaurantId() == null || 
            !restaurantRepository.existsById(menuItem.getRestaurantId())) {
            throw new IllegalArgumentException("Restaurant with ID " + menuItem.getRestaurantId() + " does not exist");
        }
        return menuItemRepository.save(menuItem);
    }

    // Get all menu items
    public List<MenuItem> getAllMenuItems() {
        return menuItemRepository.findAll();
    }

    // Get a menu item by ID
    public MenuItem getMenuItemById(Long id) {
        return menuItemRepository.findById(id).orElse(null);
    }

    // Get all menu items for a specific restaurant
    public List<MenuItem> getMenuItemsByRestaurantId(Long restaurantId) {
        return menuItemRepository.findByRestaurantId(restaurantId);
    }

    // Get available menu items for a specific restaurant
    public List<MenuItem> getAvailableMenuItemsByRestaurantId(Long restaurantId) {
        return menuItemRepository.findByRestaurantIdAndIsAvailableTrue(restaurantId);
    }

    // Update a menu item
    public MenuItem updateMenuItem(Long id, MenuItem menuItemDetails) {
        Optional<MenuItem> optionalMenuItem = menuItemRepository.findById(id);
        
        if (optionalMenuItem.isPresent()) {
            MenuItem existingMenuItem = optionalMenuItem.get();
            
            // If the restaurant ID is being updated, validate that the new restaurant exists
            if (menuItemDetails.getRestaurantId() != null && 
                !existingMenuItem.getRestaurantId().equals(menuItemDetails.getRestaurantId())) {
                
                if (!restaurantRepository.existsById(menuItemDetails.getRestaurantId())) {
                    throw new IllegalArgumentException("Restaurant with ID " + menuItemDetails.getRestaurantId() + " does not exist");
                }
                existingMenuItem.setRestaurantId(menuItemDetails.getRestaurantId());
            }
            
            // Update basic properties
            existingMenuItem.setName(menuItemDetails.getName());
            existingMenuItem.setDescription(menuItemDetails.getDescription());
            existingMenuItem.setPrice(menuItemDetails.getPrice());
            existingMenuItem.setCalories(menuItemDetails.getCalories());
            existingMenuItem.setAllergens(menuItemDetails.getAllergens());
            existingMenuItem.setCategory(menuItemDetails.getCategory());
            existingMenuItem.setIsAvailable(menuItemDetails.getIsAvailable());
            existingMenuItem.setCategoryId(menuItemDetails.getCategoryId());
            existingMenuItem.setIsPopular(menuItemDetails.getIsPopular());
            
            // Update new properties
            existingMenuItem.setImageUrl(menuItemDetails.getImageUrl());
            // Only update updatedAt, not createdAt
            existingMenuItem.setUpdatedAt(new java.sql.Timestamp(System.currentTimeMillis()));
            existingMenuItem.setAllergene(menuItemDetails.getAllergene());
            
            return menuItemRepository.save(existingMenuItem);
        }
        
        return null;
    }

    // Delete a menu item
    public boolean deleteMenuItem(Long id) {
        Optional<MenuItem> optionalMenuItem = menuItemRepository.findById(id);
        
        if (optionalMenuItem.isPresent()) {
            menuItemRepository.deleteById(id);
            return true;
        }
        
        return false;
    }
    
    // Create a default menu item (for testing)
    public MenuItem addDefaultMenuItem(Long restaurantId) {
        // Validate that the restaurant exists
        if (restaurantId == null || !restaurantRepository.existsById(restaurantId)) {
            throw new IllegalArgumentException("Restaurant with ID " + restaurantId + " does not exist");
        }
        
        MenuItem menuItem = new MenuItem();
        // Set mandatory fields
        menuItem.setName("Default Menu Item");
        menuItem.setPrice(9.99f);
        menuItem.setRestaurantId(restaurantId);
        menuItem.setUserId(1L); // Default user ID
        
        // Set optional fields with default values
        menuItem.setDescription("A delicious default menu item");
        menuItem.setCalories(500);
        menuItem.setAllergens("None");
        menuItem.setAllergene("None");
        menuItem.setCategory("Main Course");
        menuItem.setIsAvailable(true);
        menuItem.setImageUrl("https://example.com/default-food-image.jpg");
        
        // Set timestamps
        java.sql.Timestamp now = new java.sql.Timestamp(System.currentTimeMillis());
        menuItem.setCreatedAt(now);
        menuItem.setUpdatedAt(now);
        
        return menuItemRepository.save(menuItem);
    }

    // Add a new menu item specifically for a restaurant (no restaurant validation needed)
    public MenuItem addMenuItemForRestaurant(MenuItem menuItem) {
        // Set timestamps if not already set
        java.sql.Timestamp now = new java.sql.Timestamp(System.currentTimeMillis());
        if (menuItem.getCreatedAt() == null) {
            menuItem.setCreatedAt(now);
        }
        if (menuItem.getUpdatedAt() == null) {
            menuItem.setUpdatedAt(now);
        }
        
        // If userId is not set, set a default value of 1
        if (menuItem.getUserId() == null) {
            menuItem.setUserId(1L); // Default user ID for testing
        }
        
        // Restaurant ID is already set and validated by the controller
        return menuItemRepository.save(menuItem);
    }

    // Update a menu item specifically for a restaurant
    public MenuItem updateMenuItemForRestaurant(Long id, MenuItem menuItemDetails) {
        Optional<MenuItem> optionalMenuItem = menuItemRepository.findById(id);
        
        if (optionalMenuItem.isPresent()) {
            MenuItem existingMenuItem = optionalMenuItem.get();
            
            // Update basic properties (restaurant ID is already validated and set by the controller)
            existingMenuItem.setName(menuItemDetails.getName());
            existingMenuItem.setDescription(menuItemDetails.getDescription());
            existingMenuItem.setPrice(menuItemDetails.getPrice());
            existingMenuItem.setCalories(menuItemDetails.getCalories());
            existingMenuItem.setAllergens(menuItemDetails.getAllergens());
            existingMenuItem.setCategory(menuItemDetails.getCategory());
            existingMenuItem.setIsAvailable(menuItemDetails.getIsAvailable());
            existingMenuItem.setCategoryId(menuItemDetails.getCategoryId());
            existingMenuItem.setIsPopular(menuItemDetails.getIsPopular());
            
            // Update new properties
            existingMenuItem.setImageUrl(menuItemDetails.getImageUrl());
            // Only update updatedAt, not createdAt
            existingMenuItem.setUpdatedAt(new java.sql.Timestamp(System.currentTimeMillis()));
            existingMenuItem.setAllergene(menuItemDetails.getAllergene());
            
            return menuItemRepository.save(existingMenuItem);
        }
        
        return null;
    }

    public List<MenuItem> getAllMenuItemsByRestaurantId(Long restaurantId) {
        return menuItemRepository.findByRestaurantId(restaurantId);
    }

    public List<MenuItem> getMenuItemsByCategory(Long restaurantId, Long categoryId) {
        return menuItemRepository.findByRestaurantIdAndCategoryId(restaurantId, categoryId);
    }
    
    // Save a menu item
    public MenuItem saveMenuItem(MenuItem menuItem) {
        // Set timestamps if not already set
        java.sql.Timestamp now = new java.sql.Timestamp(System.currentTimeMillis());
        if (menuItem.getCreatedAt() == null) {
            menuItem.setCreatedAt(now);
        }
        menuItem.setUpdatedAt(now);
        
        return menuItemRepository.save(menuItem);
    }
    
    // Category-related methods
    public List<Category> getAllCategoriesByRestaurantId(Long restaurantId) {
        return categoryRepository.findByRestaurantIdOrderByDisplayOrderAsc(restaurantId);
    }
    
    public Category getCategoryById(Long categoryId) {
        return categoryRepository.findById(categoryId).orElse(null);
    }
    
    public Category saveCategory(Category category) {
        return categoryRepository.save(category);
    }
    
    public void deleteCategory(Long categoryId) {
        categoryRepository.deleteById(categoryId);
    }

    public void addDefaultMenuItems(Long restaurantId) {
        List<MenuItem> items = new ArrayList<>();
        Timestamp now = new Timestamp(System.currentTimeMillis());

        items.add(new MenuItem(
                null, "Mercimek Çorbası", "Traditional Turkish red lentil soup.", 12.0f, 150,
                "Gluten", "Soups", true, true, restaurantId, null,
                "https://example.com/images/mercimek.jpg", now, now, null, 1L
        ));

        items.add(new MenuItem(
                null, "Kuru Fasulye", "Stewed white beans in tomato sauce.", 18.0f, 300,
                null, "Main Course", true, true, restaurantId, null,
                "https://example.com/images/kuru-fasulye.jpg", now, now, null, 1L
        ));

        items.add(new MenuItem(
                null, "Pilav", "Steamed Turkish rice with butter.", 10.0f, 200,
                "Dairy", "Side Dishes", true, false, restaurantId, null,
                "https://example.com/images/pilav.jpg", now, now, null, 1L
        ));

        items.add(new MenuItem(
                null, "Tavuk Izgara", "Grilled chicken breast with herbs.", 25.0f, 400,
                null, "Main Course", true, true, restaurantId, null,
                "https://example.com/images/tavuk-izgara.jpg", now, now, null, 1L
        ));

        items.add(new MenuItem(
                null, "Ayran", "Traditional Turkish yogurt drink.", 6.0f, 100,
                "Dairy", "Beverages", true, false, restaurantId, null,
                "https://example.com/images/ayran.jpg", now, now, null, 1L
        ));

        items.add(new MenuItem(
                null, "Revani", "Semolina cake soaked in lemony syrup.", 14.0f, 250,
                "Gluten, Egg", "Desserts", true, false, restaurantId, null,
                "https://example.com/images/revani.jpg", now, now, null, 1L
        ));

        menuItemRepository.saveAll(items);
    }

}
