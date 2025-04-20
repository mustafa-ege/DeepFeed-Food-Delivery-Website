package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.MenuItem;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.service.MenuItemService;
import com.deepfeed.backend.service.RestaurantService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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
            return new ResponseEntity<>(newMenuItem, HttpStatus.CREATED);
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
    public ResponseEntity<Object> getMenu(
            @PathVariable("restaurantId") Long restaurantId) {
        
        try {
            System.out.println("RestaurantMenuItemController: Fetching all menu items for restaurant ID: " + restaurantId);
            
            // Check if restaurant exists
            Restaurant restaurant = restaurantService.getRestaurantById(restaurantId);
            if (restaurant == null) {
                System.err.println("Restaurant not found with ID: " + restaurantId);
                return new ResponseEntity<>(
                    Map.of("error", "Restaurant not found with ID: " + restaurantId),
                    HttpStatus.NOT_FOUND
                );
            }
            
            List<MenuItem> menuItems = menuItemService.getMenuItemsByRestaurantId(restaurantId);
            System.out.println("Found " + menuItems.size() + " menu items for restaurant ID: " + restaurantId);
            
            // Debug the first few items to see what's returned
            if (!menuItems.isEmpty()) {
                System.out.println("First menu item details: " + menuItems.get(0));
            }
            
            return new ResponseEntity<>(menuItems, HttpStatus.OK);
        } catch (Exception e) {
            System.err.println("Error retrieving menu items: " + e.getMessage());
            e.printStackTrace();
            return new ResponseEntity<>(
                Map.of("error", "Failed to retrieve menu items: " + e.getMessage()),
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }
    
    // READ: Get available menu items for a restaurant
    @GetMapping("/available")
    public ResponseEntity<Object> getAvailableItems(
            @PathVariable("restaurantId") Long restaurantId) {
        
        try {
            // Check if restaurant exists
            Restaurant restaurant = restaurantService.getRestaurantById(restaurantId);
            if (restaurant == null) {
                return new ResponseEntity<>(
                    Map.of("error", "Restaurant not found with ID: " + restaurantId),
                    HttpStatus.NOT_FOUND
                );
            }
            
            List<MenuItem> menuItems = menuItemService.getAvailableMenuItemsByRestaurantId(restaurantId);
            return new ResponseEntity<>(menuItems, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(
                Map.of("error", "Failed to retrieve available menu items: " + e.getMessage()),
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    // READ: Get a specific menu item from a restaurant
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
            
            return new ResponseEntity<>(menuItem, HttpStatus.OK);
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
            return new ResponseEntity<>(updatedMenuItem, HttpStatus.OK);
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
} 