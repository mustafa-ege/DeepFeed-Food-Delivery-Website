package com.deepfeed.backend.repository;

import com.deepfeed.backend.model.Restaurant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RestaurantRepository extends JpaRepository<Restaurant, Long> {
    // Basic operations are provided by JpaRepository
    
    Optional<Restaurant> findByName(String name);
}
