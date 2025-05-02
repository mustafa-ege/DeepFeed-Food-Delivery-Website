package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.MenuItem;
import com.deepfeed.backend.service.MenuItemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/menu-management/restaurants/{restaurantId}/menu-items")
public class MenuItemController {

    @Autowired
    private MenuItemService menuItemService;

    // Get all menu items for a restaurant
    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllMenuItems(@PathVariable Long restaurantId) {
        try {
            List<MenuItem> menuItems = menuItemService.getAllMenuItemsByRestaurantId(restaurantId);
            
            // Convert to DTOs to avoid circular references
            List<Map<String, Object>> menuItemDtos = new ArrayList<>();
            for (MenuItem menuItem : menuItems) {
                menuItemDtos.add(convertToDto(menuItem));
            }
            
            return new ResponseEntity<>(menuItemDtos, HttpStatus.OK);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Get a menu item by ID
    @GetMapping("/{menuItemId}")
    public ResponseEntity<Map<String, Object>> getMenuItemById(
            @PathVariable Long restaurantId,
            @PathVariable Long menuItemId
    ) {
        try {
            MenuItem menuItem = menuItemService.getMenuItemById(menuItemId);
            if (menuItem != null && menuItem.getRestaurantId().equals(restaurantId)) {
                return new ResponseEntity<>(convertToDto(menuItem), HttpStatus.OK);
            } else {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Add a new menu item
    @PostMapping
    public ResponseEntity<Map<String, Object>> createMenuItem(
            @PathVariable Long restaurantId,
            @RequestBody MenuItem menuItem
    ) {
        try {
            menuItem.setRestaurantId(restaurantId);
            MenuItem savedItem = menuItemService.saveMenuItem(menuItem);
            return new ResponseEntity<>(convertToDto(savedItem), HttpStatus.CREATED);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Update an existing menu item
    @PutMapping("/{menuItemId}")
    public ResponseEntity<Map<String, Object>> updateMenuItem(
            @PathVariable Long restaurantId,
            @PathVariable Long menuItemId,
            @RequestBody MenuItem menuItem
    ) {
        try {
            MenuItem existingItem = menuItemService.getMenuItemById(menuItemId);
            
            if (existingItem == null || !existingItem.getRestaurantId().equals(restaurantId)) {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
            
            menuItem.setId(menuItemId);
            menuItem.setRestaurantId(restaurantId);
            
            MenuItem updatedItem = menuItemService.updateMenuItem(menuItemId, menuItem);
            return new ResponseEntity<>(convertToDto(updatedItem), HttpStatus.OK);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Delete a menu item
    @DeleteMapping("/{menuItemId}")
    public ResponseEntity<HttpStatus> deleteMenuItem(
            @PathVariable Long restaurantId,
            @PathVariable Long menuItemId
    ) {
        try {
            MenuItem existingItem = menuItemService.getMenuItemById(menuItemId);
            
            if (existingItem == null || !existingItem.getRestaurantId().equals(restaurantId)) {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
            
            menuItemService.deleteMenuItem(menuItemId);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } catch (Exception e) {
            e.printStackTrace();
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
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
        
        return dto;
    }
}
