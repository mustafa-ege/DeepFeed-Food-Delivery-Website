package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.MenuItem;
import com.deepfeed.backend.service.MenuItemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/menu-items")
public class MenuItemController {

    @Autowired
    private MenuItemService menuItemService;

    // READ: Get all menu items (global operation across all restaurants)
    @GetMapping
    public ResponseEntity<Object> getAllMenuItems() {
        try {
            List<MenuItem> menuItems = menuItemService.getAllMenuItems();
            return new ResponseEntity<>(menuItems, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(
                Map.of("error", "Failed to retrieve menu items: " + e.getMessage()),
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    // READ: Get a menu item by ID (global operation)
    @GetMapping("/{id}")
    public ResponseEntity<Object> getMenuItemById(@PathVariable("id") Long id) {
        try {
            MenuItem menuItem = menuItemService.getMenuItemById(id);
            
            if (menuItem != null) {
                return new ResponseEntity<>(menuItem, HttpStatus.OK);
            } else {
                return new ResponseEntity<>(
                    Map.of("error", "Menu item not found with ID: " + id),
                    HttpStatus.NOT_FOUND
                );
            }
        } catch (Exception e) {
            return new ResponseEntity<>(
                Map.of("error", "Failed to retrieve menu item: " + e.getMessage()),
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }

    // READ: Get all menu items for a specific restaurant
    // This is kept for backward compatibility, but using /api/restaurants/{id}/menu-items is preferred
    @GetMapping("/restaurant/{restaurantId}")
    public ResponseEntity<Object> getMenuItemsByRestaurantId(@PathVariable("restaurantId") Long restaurantId) {
        try {
            List<MenuItem> menuItems = menuItemService.getMenuItemsByRestaurantId(restaurantId);
            return new ResponseEntity<>(menuItems, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(
                Map.of("error", "Failed to retrieve menu items: " + e.getMessage()),
                HttpStatus.INTERNAL_SERVER_ERROR
            );
        }
    }
}
