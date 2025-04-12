package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.Category;
import com.deepfeed.backend.service.MenuItemService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/restaurants/{restaurantId}/categories")
public class CategoryController {

    @Autowired
    private MenuItemService menuItemService;

    // Get all categories for a restaurant
    @GetMapping
    public ResponseEntity<List<Category>> getAllCategories(@PathVariable Long restaurantId) {
        try {
            List<Category> categories = menuItemService.getAllCategoriesByRestaurantId(restaurantId);
            return new ResponseEntity<>(categories, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Get a category by ID
    @GetMapping("/{categoryId}")
    public ResponseEntity<Category> getCategoryById(
            @PathVariable Long restaurantId,
            @PathVariable Long categoryId
    ) {
        try {
            Category category = menuItemService.getCategoryById(categoryId);
            if (category != null && category.getRestaurantId().equals(restaurantId)) {
                return new ResponseEntity<>(category, HttpStatus.OK);
            } else {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Add a new category
    @PostMapping
    public ResponseEntity<Category> addCategory(
            @PathVariable Long restaurantId,
            @RequestBody Category category
    ) {
        try {
            category.setRestaurantId(restaurantId);
            Category savedCategory = menuItemService.saveCategory(category);
            return new ResponseEntity<>(savedCategory, HttpStatus.CREATED);
        } catch (Exception e) {
            return new ResponseEntity<>(null, HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Update a category
    @PutMapping("/{categoryId}")
    public ResponseEntity<Category> updateCategory(
            @PathVariable Long restaurantId,
            @PathVariable Long categoryId,
            @RequestBody Category category
    ) {
        try {
            Category existingCategory = menuItemService.getCategoryById(categoryId);
            
            if (existingCategory == null || !existingCategory.getRestaurantId().equals(restaurantId)) {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
            
            // Update category fields
            existingCategory.setName(category.getName());
            existingCategory.setDescription(category.getDescription());
            existingCategory.setDisplayOrder(category.getDisplayOrder());
            
            Category updatedCategory = menuItemService.saveCategory(existingCategory);
            return new ResponseEntity<>(updatedCategory, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // Delete a category
    @DeleteMapping("/{categoryId}")
    public ResponseEntity<HttpStatus> deleteCategory(
            @PathVariable Long restaurantId,
            @PathVariable Long categoryId
    ) {
        try {
            Category category = menuItemService.getCategoryById(categoryId);
            
            if (category == null || !category.getRestaurantId().equals(restaurantId)) {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            }
            
            menuItemService.deleteCategory(categoryId);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } catch (Exception e) {
            return new ResponseEntity<>(HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }
} 