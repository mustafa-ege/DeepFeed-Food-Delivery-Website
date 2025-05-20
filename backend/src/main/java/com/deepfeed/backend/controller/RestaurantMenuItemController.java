package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.MenuItem;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.service.MenuItemService;
import com.deepfeed.backend.service.RestaurantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/restaurants/{restaurantId}/menu-items")
public class RestaurantMenuItemController {

    @Autowired
    private MenuItemService menuItemService;
    
    @Autowired
    private RestaurantService restaurantService;

    // CREATE: Add a new menu item to a restaurant
    @PostMapping
    public ResponseEntity<Object> addMenuItem(
            @PathVariable("restaurantId") Long restaurantId, 
            @RequestBody MenuItem menuItem) {
        
        try {
            System.out.println("RestaurantMenuItemController: Received request to add menu item for restaurant ID: " + restaurantId);
            System.out.println("Menu item details: " + menuItem);
            
            // Check if restaurant exists
            Restaurant restaurant = restaurantService.getRestaurantById(restaurantId);
            if (restaurant == null) {
                System.err.println("Restaurant not found with ID: " + restaurantId);
                return new ResponseEntity<>(
                    Map.of("error", "Restaurant not found with ID: " + restaurantId),
                    HttpStatus.NOT_FOUND
                );
            }
            
            // Set the restaurant ID for the menu item automatically
            menuItem.setRestaurantId(restaurantId);
            
            // Ensure userId is set if not provided
            if (menuItem.getUserId() == null) {
                System.out.println("Setting default userId (1) as it was null");
                menuItem.setUserId(1L);
            }
            
            // Save the menu item
            MenuItem newMenuItem = menuItemService.addMenuItemForRestaurant(menuItem);
            System.out.println("Menu item created successfully with ID: " + newMenuItem.getId());
            
            // Convert to DTO to avoid circular references
            Map<String, Object> menuItemDto = convertToDto(newMenuItem);
            return new ResponseEntity<>(menuItemDto, HttpStatus.CREATED);
        } catch (Exception e) {
            System.err.println("Error creating menu item: " + e.getMessage());
            e.printStackTrace();
            return new ResponseEntity<>(
                Map.of("error", "Failed to create menu item: " + e.getMessage()),
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    // READ: Get all menu items for a restaurant
    @GetMapping
    public ResponseEntity<Object> getAllMenuItems(@PathVariable("restaurantId") Long restaurantId) {
        try {
            System.out.println("RestaurantMenuItemController: Fetching all menu items for restaurant ID: " + restaurantId);
            
            // Check if restaurant exists
            Restaurant restaurant = restaurantService.getRestaurantById(restaurantId);
            if (restaurant == null) {
                return new ResponseEntity<>(
                    Map.of("error", "Restaurant not found with ID: " + restaurantId),
                    HttpStatus.NOT_FOUND
                );
            }
            
            // Get menu items for the restaurant
            List<MenuItem> menuItems = menuItemService.getAllMenuItemsByRestaurantId(restaurantId);
            System.out.println("Found " + menuItems.size() + " menu items for restaurant ID: " + restaurantId);
            
            // Convert to DTOs to avoid circular references
            List<Map<String, Object>> menuItemDtos = new ArrayList<>();
            for (MenuItem menuItem : menuItems) {
                menuItemDtos.add(convertToDto(menuItem));
            }
            
            return new ResponseEntity<>(menuItemDtos, HttpStatus.OK);
        } catch (Exception e) {
            System.err.println("Error fetching menu items: " + e.getMessage());
            e.printStackTrace();
            return new ResponseEntity<>(
                Map.of("error", "Failed to fetch menu items: " + e.getMessage()),
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    // READ: Get menu items by category for a restaurant
    @GetMapping("/by-category/{categoryId}")
    public ResponseEntity<Object> getMenuItemsByCategory(
            @PathVariable("restaurantId") Long restaurantId,
            @PathVariable("categoryId") Long categoryId) {
        
        try {
            // Check if restaurant exists
            Restaurant restaurant = restaurantService.getRestaurantById(restaurantId);
            if (restaurant == null) {
                return new ResponseEntity<>(
                    Map.of("error", "Restaurant not found with ID: " + restaurantId),
                    HttpStatus.NOT_FOUND
                );
            }
            
            // Get menu items for the restaurant and category
            List<MenuItem> menuItems = menuItemService.getMenuItemsByCategory(restaurantId, categoryId);
            
            // Convert to DTOs to avoid circular references
            List<Map<String, Object>> menuItemDtos = new ArrayList<>();
            for (MenuItem menuItem : menuItems) {
                menuItemDtos.add(convertToDto(menuItem));
            }
            
            return new ResponseEntity<>(menuItemDtos, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(
                Map.of("error", "Failed to fetch menu items by category: " + e.getMessage()),
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    @GetMapping("/{itemId}")
    public ResponseEntity<Object> getMenuItemById(
            @PathVariable("restaurantId") Long restaurantId,
            @PathVariable("itemId") Long itemId) {
        
        try {
            // Check if restaurant exists
            Restaurant restaurant = restaurantService.getRestaurantById(restaurantId);
            if (restaurant == null) {
                return new ResponseEntity<>(
                    Map.of("error", "Restaurant not found with ID: " + restaurantId),
                    HttpStatus.NOT_FOUND
                );
            }
            
            // Get the menu item
            MenuItem menuItem = menuItemService.getMenuItemById(itemId);
            
            // Check if menu item exists and belongs to the restaurant
            if (menuItem == null) {
                return new ResponseEntity<>(
                    Map.of("error", "Menu item not found with ID: " + itemId),
                    HttpStatus.NOT_FOUND
                );
            } else if (!menuItem.getRestaurantId().equals(restaurantId)) {
                return new ResponseEntity<>(
                    Map.of("error", "Menu item with ID: " + itemId + " does not belong to restaurant with ID: " + restaurantId),
                    HttpStatus.BAD_REQUEST
                );
            }
            
            // Convert to DTO to avoid circular references
            Map<String, Object> menuItemDto = convertToDto(menuItem);
            return new ResponseEntity<>(menuItemDto, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(
                Map.of("error", "Failed to retrieve menu item: " + e.getMessage()),
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    // UPDATE: Update a menu item for a restaurant
    @PutMapping("/{itemId}")
    public ResponseEntity<Object> updateMenuItem(
            @PathVariable("restaurantId") Long restaurantId,
            @PathVariable("itemId") Long itemId,
            @RequestBody MenuItem menuItem) {
        
        try {
            // Check if restaurant exists
            Restaurant restaurant = restaurantService.getRestaurantById(restaurantId);
            if (restaurant == null) {
                return new ResponseEntity<>(
                    Map.of("error", "Restaurant not found with ID: " + restaurantId),
                    HttpStatus.NOT_FOUND
                );
            }
            
            // Check if menu item exists and belongs to the restaurant
            MenuItem existingMenuItem = menuItemService.getMenuItemById(itemId);
            if (existingMenuItem == null) {
                return new ResponseEntity<>(
                    Map.of("error", "Menu item not found with ID: " + itemId),
                    HttpStatus.NOT_FOUND
                );
            } else if (!existingMenuItem.getRestaurantId().equals(restaurantId)) {
                return new ResponseEntity<>(
                    Map.of("error", "Menu item with ID: " + itemId + " does not belong to restaurant with ID: " + restaurantId),
                    HttpStatus.BAD_REQUEST
                );
            }
            
            // Ensure the restaurant ID doesn't change
            menuItem.setRestaurantId(restaurantId);
            
            // Update the menu item
            MenuItem updatedMenuItem = menuItemService.updateMenuItemForRestaurant(itemId, menuItem);
            
            // Convert to DTO to avoid circular references
            Map<String, Object> menuItemDto = convertToDto(updatedMenuItem);
            return new ResponseEntity<>(menuItemDto, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(
                Map.of("error", "Failed to update menu item: " + e.getMessage()),
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    // DELETE: Delete a menu item from a restaurant
    @DeleteMapping("/{itemId}")
    public ResponseEntity<Object> deleteMenuItem(
            @PathVariable("restaurantId") Long restaurantId,
            @PathVariable("itemId") Long itemId) {
        
        try {
            // Check if restaurant exists
            Restaurant restaurant = restaurantService.getRestaurantById(restaurantId);
            if (restaurant == null) {
                return new ResponseEntity<>(
                    Map.of("error", "Restaurant not found with ID: " + restaurantId),
                    HttpStatus.NOT_FOUND
                );
            }
            
            // Check if menu item exists and belongs to the restaurant
            MenuItem existingItem = menuItemService.getMenuItemById(itemId);
            if (existingItem == null) {
                return new ResponseEntity<>(
                    Map.of("error", "Menu item not found with ID: " + itemId),
                    HttpStatus.NOT_FOUND
                );
            }
            
            if (!existingItem.getRestaurantId().equals(restaurantId)) {
                return new ResponseEntity<>(
                    Map.of("error", "Menu item with ID " + itemId + " does not belong to restaurant with ID " + restaurantId),
                    HttpStatus.FORBIDDEN
                );
            }
            
            // Delete the menu item
            menuItemService.deleteMenuItem(itemId);
            return new ResponseEntity<>(
                Map.of("message", "Menu item deleted successfully"),
                HttpStatus.OK
            );
        } catch (Exception e) {
            return new ResponseEntity<>(
                Map.of("error", "Failed to delete menu item: " + e.getMessage()),
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }
    
    // Helper method to convert MenuItem entity to a safe DTO without circular references
    private Map<String, Object> convertToDto(MenuItem menuItem) {
        Map<String, Object> dto = new HashMap<>();
        dto.put("id", menuItem.getId());
        dto.put("name", menuItem.getName());
        dto.put("description", menuItem.getDescription());
        dto.put("price", menuItem.getPrice());
        dto.put("calories", menuItem.getCalories());
        dto.put("allergens", menuItem.getAllergens());
        dto.put("allergene", menuItem.getAllergene());
        dto.put("category", menuItem.getCategory());
        dto.put("categoryId", menuItem.getCategoryId());
        dto.put("isAvailable", menuItem.getIsAvailable());
        dto.put("isPopular", menuItem.getIsPopular());
        dto.put("restaurantId", menuItem.getRestaurantId());
        dto.put("imageUrl", menuItem.getImageUrl());
        dto.put("createdAt", menuItem.getCreatedAt());
        dto.put("updatedAt", menuItem.getUpdatedAt());
        dto.put("userId", menuItem.getUserId());
        
        // Only include minimal restaurant info if needed
        if (menuItem.getRestaurant() != null) {
            Map<String, Object> restaurantInfo = new HashMap<>();
            restaurantInfo.put("id", menuItem.getRestaurant().getId());
            restaurantInfo.put("name", menuItem.getRestaurant().getName());
            dto.put("restaurantInfo", restaurantInfo);
        }
        
        return dto;
    }
} 