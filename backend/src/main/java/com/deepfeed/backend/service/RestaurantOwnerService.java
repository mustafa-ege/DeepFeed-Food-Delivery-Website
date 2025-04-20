package com.deepfeed.backend.service;

import com.deepfeed.backend.model.RestaurantOwner;

import java.util.List;

public interface RestaurantOwnerService {
    RestaurantOwner getOwnerById(Long ownerId);
    RestaurantOwner getOwnerByUserId(Long userId);
    RestaurantOwner registerOwner(Long userId, String phoneNumber, String address);
    RestaurantOwner updateOwnerDetails(Long ownerId, String phoneNumber, String address);
    RestaurantOwner createRestaurantOwner(RestaurantOwner owner);
    
    // Restaurant management methods
    RestaurantOwner addRestaurantToOwner(Long ownerId, Long restaurantId);
    RestaurantOwner removeRestaurantFromOwner(Long ownerId, Long restaurantId);
    List<Long> getOwnedRestaurantIds(Long ownerId);
} 