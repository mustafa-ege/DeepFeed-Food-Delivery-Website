package com.deepfeed.backend.repository;

import com.deepfeed.backend.model.RestaurantOwner;
import com.deepfeed.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface RestaurantOwnerRepository extends JpaRepository<RestaurantOwner, Long> {
    Optional<RestaurantOwner> findByUser(User user);
    Optional<RestaurantOwner> findByUserId(Long userId);
} 