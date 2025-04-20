package com.deepfeed.backend.service;

import com.deepfeed.backend.model.MenuItem;
import com.deepfeed.backend.model.Category;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.repository.MenuItemRepository;
import com.deepfeed.backend.repository.CategoryRepository;
import com.deepfeed.backend.repository.RestaurantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.logging.Level;
import java.util.logging.Logger;

@Service
public class MenuItemService {

    private static final Logger logger = Logger.getLogger(MenuItemService.class.getName());

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;
    
    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private FileStorageService fileStorageService;

    // Create a new menu item
    @Transactional
    public MenuItem addMenuItem(MenuItem menuItem) {
        // Validate that the restaurant exists
        if (menuItem.getRestaurantId() == null || 
            !restaurantRepository.existsById(menuItem.getRestaurantId())) {
            throw new IllegalArgumentException("Restaurant with ID " + menuItem.getRestaurantId() + " does not exist");
        }
        
        // Populate the Restaurant reference
        Optional<Restaurant> restaurant = restaurantRepository.findById(menuItem.getRestaurantId());
        if (restaurant.isPresent()) {
            menuItem.setRestaurant(restaurant.get());
        }
        
        // Handle category ID and category name
        if (menuItem.getCategoryId() != null) {
            // Fetch the category to get its name
            Category category = categoryRepository.findById(menuItem.getCategoryId()).orElse(null);
            if (category != null) {
                menuItem.setCategory(category.getName());
                logger.info("Setting category name to: " + category.getName() + " for new item");
            } else {
                menuItem.setCategory(null);
                logger.warning("Category with ID " + menuItem.getCategoryId() + " not found when adding item");
            }
        } else {
            // If categoryId is null, ensure category is also null
            menuItem.setCategoryId(null);
            menuItem.setCategory(null);
            logger.info("Setting both categoryId and category to null for new item");
        }
        
        // Ensure required fields have default values
        if (menuItem.getIsPopular() == null) {
            menuItem.setIsPopular(false);
        }
        if (menuItem.getIsAvailable() == null) {
            menuItem.setIsAvailable(true);
        }
        
        // If userId is not set, set a default value of 1
        if (menuItem.getUserId() == null) {
            menuItem.setUserId(1L); // Default user ID for testing
        }
        
        // Set timestamps
        java.sql.Timestamp now = new java.sql.Timestamp(System.currentTimeMillis());
        if (menuItem.getCreatedAt() == null) {
            menuItem.setCreatedAt(now);
        }
        menuItem.setUpdatedAt(now);
        
        MenuItem savedItem = menuItemRepository.save(menuItem);
        logger.info("Added new menu item with categoryId: " + savedItem.getCategoryId() + ", category: " + savedItem.getCategory());
        return savedItem;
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
    @Transactional
    public MenuItem updateMenuItem(Long id, MenuItem menuItemDetails) {
        Optional<MenuItem> optionalMenuItem = menuItemRepository.findById(id);
        
        if (optionalMenuItem.isPresent()) {
            MenuItem existingMenuItem = optionalMenuItem.get();
            String oldImageUrl = existingMenuItem.getImageUrl(); // Store old URL
            
            logger.info("Updating menu item ID: " + id);
            logger.info("Existing categoryId: " + existingMenuItem.getCategoryId());
            logger.info("New categoryId from request: " + menuItemDetails.getCategoryId());
            
            // If the restaurant ID is being updated, validate that the new restaurant exists
            if (menuItemDetails.getRestaurantId() != null && 
                !existingMenuItem.getRestaurantId().equals(menuItemDetails.getRestaurantId())) {
                
                if (!restaurantRepository.existsById(menuItemDetails.getRestaurantId())) {
                    throw new IllegalArgumentException("Restaurant with ID " + menuItemDetails.getRestaurantId() + " does not exist");
                }
                
                // Update the restaurant reference
                Optional<Restaurant> restaurant = restaurantRepository.findById(menuItemDetails.getRestaurantId());
                if (restaurant.isPresent()) {
                    existingMenuItem.setRestaurant(restaurant.get());
                }
                
                existingMenuItem.setRestaurantId(menuItemDetails.getRestaurantId());
            }
            
            // Update basic properties
            existingMenuItem.setName(menuItemDetails.getName());
            existingMenuItem.setDescription(menuItemDetails.getDescription());
            existingMenuItem.setPrice(menuItemDetails.getPrice());
            existingMenuItem.setCalories(menuItemDetails.getCalories());
            existingMenuItem.setAllergens(menuItemDetails.getAllergens());
            
            // Explicitly handle both categoryId and category fields
            // This is similar to how DataInitializer does it
            if (menuItemDetails.getCategoryId() != null) {
                // Set categoryId field
                existingMenuItem.setCategoryId(menuItemDetails.getCategoryId());
                
                // Also set the category name field by fetching from repository
                Category category = categoryRepository.findById(menuItemDetails.getCategoryId()).orElse(null);
                if (category != null) {
                    existingMenuItem.setCategory(category.getName());
                    logger.info("Setting category name to: " + category.getName());
                } else {
                    existingMenuItem.setCategory(null);
                    logger.warning("Category with ID " + menuItemDetails.getCategoryId() + " not found");
                }
            } else {
                // If categoryId is null, set both fields to null
                existingMenuItem.setCategoryId(null);
                existingMenuItem.setCategory(null);
                logger.info("Setting both categoryId and category to null");
            }
            
            existingMenuItem.setIsAvailable(menuItemDetails.getIsAvailable() != null ? menuItemDetails.getIsAvailable() : true);
            existingMenuItem.setIsPopular(menuItemDetails.getIsPopular() != null ? menuItemDetails.getIsPopular() : false);
            
            // Update new properties
            existingMenuItem.setImageUrl(menuItemDetails.getImageUrl());
            // Only update updatedAt, not createdAt
            existingMenuItem.setUpdatedAt(new java.sql.Timestamp(System.currentTimeMillis()));
            existingMenuItem.setAllergene(menuItemDetails.getAllergene());
            
            // Save the changes
            MenuItem updatedMenuItem = menuItemRepository.save(existingMenuItem);
            logger.info("After save, categoryId: " + updatedMenuItem.getCategoryId());
            logger.info("After save, category: " + updatedMenuItem.getCategory());

            // After successful save, delete the old image if it changed and was an uploaded file
            String newImageUrl = updatedMenuItem.getImageUrl();
            boolean imageChanged = (oldImageUrl != null && !oldImageUrl.equals(newImageUrl)) || (oldImageUrl == null && newImageUrl != null);
            boolean oldImageWasUploaded = oldImageUrl != null && oldImageUrl.contains("/api/files/");

            if (imageChanged && oldImageWasUploaded) {
                try {
                    String oldFileName = oldImageUrl.substring(oldImageUrl.lastIndexOf("/") + 1);
                    logger.info("Deleting old image file after update: " + oldFileName);
                    fileStorageService.deleteFile(oldFileName);
                } catch (Exception e) {
                    logger.log(Level.WARNING, "Could not delete old image file " + oldImageUrl + " after update.", e);
                }
            }
            
            return updatedMenuItem;
        }
        
        return null;
    }

    // Delete a menu item
    @Transactional
    public boolean deleteMenuItem(Long id) {
        Optional<MenuItem> optionalMenuItem = menuItemRepository.findById(id);
        
        if (optionalMenuItem.isPresent()) {
            MenuItem menuItem = optionalMenuItem.get();
            String imageUrl = menuItem.getImageUrl(); // Get image URL before deleting
            boolean isUploadedFile = imageUrl != null && imageUrl.contains("/api/files/");
            
            // First delete from database
            menuItemRepository.deleteById(id);
            logger.info("Deleted menu item with ID: " + id);
            
            // After successful DB delete, attempt to delete the file
            if (isUploadedFile) {
                try {
                    String fileName = imageUrl.substring(imageUrl.lastIndexOf("/") + 1);
                    logger.info("Attempting to delete associated image file: " + fileName);
                    boolean deleted = fileStorageService.deleteFile(fileName);
                    if (!deleted) {
                         logger.warning("Could not delete image file " + fileName + " for deleted menu item " + id);
                    }
                } catch (Exception e) {
                    logger.log(Level.WARNING, "Error deleting image file " + imageUrl + " for menu item " + id, e);
                }
            }
            
            return true;
        }
        
        logger.warning("Attempted to delete non-existent menu item with ID: " + id);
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
        menuItem.setIsPopular(false); // Ensure default is set
        menuItem.setImageUrl("https://example.com/default-food-image.jpg");
        
        // Set timestamps
        java.sql.Timestamp now = new java.sql.Timestamp(System.currentTimeMillis());
        menuItem.setCreatedAt(now);
        menuItem.setUpdatedAt(now);
        
        // Set restaurant reference
        Optional<Restaurant> restaurant = restaurantRepository.findById(restaurantId);
        if (restaurant.isPresent()) {
            menuItem.setRestaurant(restaurant.get());
        }
        
        return menuItemRepository.save(menuItem);
    }

    // Add a new menu item specifically for a restaurant (no restaurant validation needed)
    @Transactional
    public MenuItem addMenuItemForRestaurant(MenuItem menuItem) {
        // Set timestamps if not already set
        java.sql.Timestamp now = new java.sql.Timestamp(System.currentTimeMillis());
        if (menuItem.getCreatedAt() == null) {
            menuItem.setCreatedAt(now);
        }
        if (menuItem.getUpdatedAt() == null) {
            menuItem.setUpdatedAt(now);
        }
        
        // Essential check: If userId is not set, set a default value of 1
        if (menuItem.getUserId() == null) {
            logger.info("Setting default userId (1) as it was null in addMenuItemForRestaurant");
            menuItem.setUserId(1L); // Default user ID for testing
        }
        
        // Set restaurant reference
        if (menuItem.getRestaurantId() != null) {
            Optional<Restaurant> restaurant = restaurantRepository.findById(menuItem.getRestaurantId());
            if (restaurant.isPresent()) {
                menuItem.setRestaurant(restaurant.get());
            }
        }
        
        // Handle category ID and category name
        if (menuItem.getCategoryId() != null) {
            // Fetch the category to get its name
            Category category = categoryRepository.findById(menuItem.getCategoryId()).orElse(null);
            if (category != null) {
                menuItem.setCategory(category.getName());
                logger.info("Setting category name to: " + category.getName() + " for restaurant-specific item");
            } else {
                menuItem.setCategory(null);
                logger.warning("Category with ID " + menuItem.getCategoryId() + " not found when adding restaurant-specific item");
            }
        } else {
            // If categoryId is null, ensure category is also null
            menuItem.setCategoryId(null);
            menuItem.setCategory(null);
            logger.info("Setting both categoryId and category to null for restaurant-specific item");
        }
        
        // Ensure required fields have default values
        if (menuItem.getIsPopular() == null) {
            menuItem.setIsPopular(false);
        }
        if (menuItem.getIsAvailable() == null) {
            menuItem.setIsAvailable(true);
        }

        // Restaurant ID is already set and validated by the controller
        try {
            MenuItem savedItem = menuItemRepository.save(menuItem);
            logger.info("Added new restaurant-specific menu item with ID: " + savedItem.getId() + ", categoryId: " + savedItem.getCategoryId() + ", category: " + savedItem.getCategory());
            return savedItem;
        } catch (Exception e) {
            logger.severe("Error saving menu item: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    // Update a menu item specifically for a restaurant
    @Transactional
    public MenuItem updateMenuItemForRestaurant(Long id, MenuItem menuItemDetails) {
        return updateMenuItem(id, menuItemDetails); // Reuse the main update logic
    }

    public List<MenuItem> getAllMenuItemsByRestaurantId(Long restaurantId) {
        return menuItemRepository.findByRestaurantId(restaurantId);
    }

    public List<MenuItem> getMenuItemsByCategory(Long restaurantId, Long categoryId) {
        return menuItemRepository.findByRestaurantIdAndCategoryId(restaurantId, categoryId);
    }
    
    // Save a menu item
    @Transactional
    public MenuItem saveMenuItem(MenuItem menuItem) {
        // Set timestamps if not already set
        java.sql.Timestamp now = new java.sql.Timestamp(System.currentTimeMillis());
        if (menuItem.getCreatedAt() == null) {
            menuItem.setCreatedAt(now);
        }
        menuItem.setUpdatedAt(now);
        
        // Ensure the restaurant reference is set if restaurantId is present
        if (menuItem.getRestaurantId() != null && menuItem.getRestaurant() == null) {
            Optional<Restaurant> restaurant = restaurantRepository.findById(menuItem.getRestaurantId());
            if (restaurant.isPresent()) {
                menuItem.setRestaurant(restaurant.get());
            }
        }
        
        // Handle category ID and category name
        if (menuItem.getCategoryId() != null) {
            // Fetch the category to get its name
            Category category = categoryRepository.findById(menuItem.getCategoryId()).orElse(null);
            if (category != null) {
                menuItem.setCategory(category.getName());
                logger.info("Setting category name to: " + category.getName() + " for generic save");
            } else {
                menuItem.setCategory(null);
                logger.warning("Category with ID " + menuItem.getCategoryId() + " not found during generic save");
            }
        } else {
            // If categoryId is null, ensure category is also null
            menuItem.setCategoryId(null);
            menuItem.setCategory(null);
            logger.info("Setting both categoryId and category to null for generic save");
        }
        
         // Ensure required fields have default values
        if (menuItem.getIsPopular() == null) {
            menuItem.setIsPopular(false);
        }
        if (menuItem.getIsAvailable() == null) {
            menuItem.setIsAvailable(true);
        }

        MenuItem savedItem = menuItemRepository.save(menuItem);
        logger.info("Generic save of menu item with categoryId: " + savedItem.getCategoryId() + ", category: " + savedItem.getCategory());
        return savedItem;
    }
    
    // Category-related methods
    public List<Category> getAllCategoriesByRestaurantId(Long restaurantId) {
        return categoryRepository.findByRestaurantIdOrderByDisplayOrderAsc(restaurantId);
    }
    
    public Category getCategoryById(Long categoryId) {
        return categoryRepository.findById(categoryId).orElse(null);
    }
    
    @Transactional
    public Category saveCategory(Category category) {
        return categoryRepository.save(category);
    }
    
    @Transactional
    public void deleteCategory(Long categoryId) {
        // Find menu items associated with this category
        List<MenuItem> itemsInCategory = menuItemRepository.findByCategoryId(categoryId);
        
        // Set categoryId to null for these items before deleting the category
        for (MenuItem item : itemsInCategory) {
            item.setCategoryId(null);
            menuItemRepository.save(item); // Update each item
        }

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
