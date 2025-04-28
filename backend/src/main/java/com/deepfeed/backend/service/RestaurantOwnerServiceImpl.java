package com.deepfeed.backend.service;

import com.deepfeed.backend.model.RestaurantOwner;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.repository.RestaurantOwnerRepository;
import com.deepfeed.backend.repository.RestaurantRepository;
import com.deepfeed.backend.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional
public class RestaurantOwnerServiceImpl implements RestaurantOwnerService {

    private final RestaurantOwnerRepository ownerRepository;
    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;

    @Override
    public RestaurantOwner getOwnerById(Long ownerId) {
        return ownerRepository.findById(ownerId)
                .orElseThrow(() -> new EntityNotFoundException("Restaurant owner not found"));
    }

    @Override
    public RestaurantOwner getOwnerByUserId(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        return ownerRepository.findByUser(user)
                .orElseThrow(() -> new EntityNotFoundException("Restaurant owner not found for user"));
    }

    @Override
    public RestaurantOwner registerOwner(Long userId, String phoneNumber, String address) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        RestaurantOwner owner = new RestaurantOwner();
        owner.setUser(user);
        owner.setPhoneNumber(phoneNumber);
        owner.setAddress(address);

        return ownerRepository.save(owner);
    }

    @Override
    public RestaurantOwner updateOwnerDetails(Long ownerId, String phoneNumber, String address) {
        RestaurantOwner owner = getOwnerById(ownerId);
        owner.setPhoneNumber(phoneNumber);
        owner.setAddress(address);
        return ownerRepository.save(owner);
    }

    @Override
    public RestaurantOwner createRestaurantOwner(RestaurantOwner owner) {
        return ownerRepository.save(owner);
    }

    @Override
    public RestaurantOwner addRestaurantToOwner(Long ownerId, Long restaurantId) {
        // Verify restaurant exists
        restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new EntityNotFoundException("Restaurant not found"));

        // Always retrieve a fresh instance from the database to avoid stale data
        RestaurantOwner owner = ownerRepository.findById(ownerId)
                .orElseThrow(() -> new EntityNotFoundException("Restaurant owner not found"));
        
        // Get the current list - potentially could have been modified elsewhere
        List<Long> currentRestaurants = owner.getOwnedRestaurantIds();
        
        // Avoid duplicates with explicit check
        if (!currentRestaurants.contains(restaurantId)) {
            System.out.println("Adding restaurant " + restaurantId + " to owner " + ownerId);
            currentRestaurants.add(restaurantId);
            owner = ownerRepository.save(owner);
            // Flush to ensure changes are persisted
            ownerRepository.flush();
        } else {
            System.out.println("Restaurant " + restaurantId + " is already associated with owner " + ownerId + ", skipping...");
        }
        
        return owner;
    }

    @Override
    public RestaurantOwner removeRestaurantFromOwner(Long ownerId, Long restaurantId) {
        RestaurantOwner owner = getOwnerById(ownerId);
        owner.getOwnedRestaurantIds().remove(restaurantId);
        return ownerRepository.save(owner);
    }

    @Override
    public List<Long> getOwnedRestaurantIds(Long ownerId) {
        RestaurantOwner owner = getOwnerById(ownerId);
        return owner.getOwnedRestaurantIds();
    }
} 