package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.MenuItem;
import com.deepfeed.backend.service.MenuItemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/menu-management/restaurants/{restaurantId}/menu-items")
public class MenuItemController {

    @Autowired
    private MenuItemService menuItemService;

    // Get all menu items for a restaurant
    @GetMapping
    public ResponseEntity<List<MenuItem>> getAllMenuItems(@PathVariable Long restaurantId) {
        try {
            List<MenuItem> menuItems = menuItemService.getMenuItemsByRestaurantId(restaurantId);
            return new ResponseEntity<>(menuItems, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Get a menu item by ID
    @GetMapping("/{menuItemId}")
    public ResponseEntity<MenuItem> getMenuItemById(
            @PathVariable Long restaurantId,
            @PathVariable Long menuItemId
    ) {
        try {
            MenuItem menuItem = menuItemService.getMenuItemById(menuItemId);
            if (menuItem != null && menuItem.getRestaurantId().equals(restaurantId)) {
                return new ResponseEntity<>(menuItem, HttpStatus.OK);
            } else {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Add a new menu item
    @PostMapping
    public ResponseEntity<MenuItem> addMenuItem(
            @PathVariable Long restaurantId,
            @RequestBody MenuItem menuItem
    ) {
        try {
            System.out.println("Received menu item: " + menuItem);
            menuItem.setRestaurantId(restaurantId);
            MenuItem savedMenuItem = menuItemService.addMenuItem(menuItem);
            return new ResponseEntity<>(savedMenuItem, HttpStatus.CREATED);
        } catch (Exception e) {
            System.err.println("Error adding menu item: " + e.getMessage());
            e.printStackTrace();
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Update a menu item
    @PutMapping("/{menuItemId}")
    public ResponseEntity<MenuItem> updateMenuItem(
            @PathVariable Long restaurantId,
            @PathVariable Long menuItemId,
            @RequestBody MenuItem menuItem
    ) {
        try {
            System.out.println("Received update request for menuItemId: " + menuItemId);
            System.out.println("Received menuItem with categoryId: " + menuItem.getCategoryId());
            System.out.println("Menu item details: " + menuItem);
            
            MenuItem existingMenuItem = menuItemService.getMenuItemById(menuItemId);
            
            if (existingMenuItem == null || !existingMenuItem.getRestaurantId().equals(restaurantId)) {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
            
            // Ensure the ID and restaurantId are correctly set
            menuItem.setId(menuItemId);
            menuItem.setRestaurantId(restaurantId);
            
            // Preserve existing values if not provided in the update
            if (menuItem.getUserId() == null) {
                menuItem.setUserId(existingMenuItem.getUserId());
            }
            
            // Explicitly handle categoryId - ensure null if it was intended to be null
            // No need to convert - backend will parse appropriately
            
            MenuItem updatedMenuItem = menuItemService.updateMenuItem(menuItemId, menuItem);
            System.out.println("Updated menuItem with categoryId: " + updatedMenuItem.getCategoryId());
            
            return new ResponseEntity<>(updatedMenuItem, HttpStatus.OK);
        } catch (Exception e) {
            System.err.println("Error updating menu item: " + e.getMessage());
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Delete a menu item
    @DeleteMapping("/{menuItemId}")
    public ResponseEntity<HttpStatus> deleteMenuItem(
            @PathVariable Long restaurantId,
            @PathVariable Long menuItemId
    ) {
        try {
            MenuItem menuItem = menuItemService.getMenuItemById(menuItemId);
            
            if (menuItem == null || !menuItem.getRestaurantId().equals(restaurantId)) {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
            
            boolean deleted = menuItemService.deleteMenuItem(menuItemId);
            if (deleted) {
                return new ResponseEntity<>(HttpStatus.NO_CONTENT);
            } else {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Get all menu items for a specific category
    @GetMapping("/category/{categoryId}")
    public ResponseEntity<List<MenuItem>> getMenuItemsByCategory(
            @PathVariable Long restaurantId,
            @PathVariable Long categoryId
    ) {
        try {
            List<MenuItem> menuItems = menuItemService.getMenuItemsByCategory(restaurantId, categoryId);
            return new ResponseEntity<>(menuItems, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
}
