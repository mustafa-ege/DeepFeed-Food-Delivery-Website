package com.deepfeed.backend.repository;

import com.deepfeed.backend.model.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MenuItemRepository extends JpaRepository<MenuItem, Long> {
    // Custom query to find all menu items for a specific restaurant
    List<MenuItem> findByRestaurantId(Long restaurantId);
    
    // Custom query to find all available menu items for a specific restaurant
    List<MenuItem> findByRestaurantIdAndIsAvailableTrue(Long restaurantId);

    List<MenuItem> findByRestaurantIdAndCategoryId(Long restaurantId, Long categoryId);
    
    Long countByCategoryId(Long categoryId);

    List<MenuItem> findByCategoryId(Long categoryId);
}
