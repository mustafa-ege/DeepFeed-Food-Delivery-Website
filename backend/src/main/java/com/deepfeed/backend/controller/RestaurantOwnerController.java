package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.RestaurantOwner;
import com.deepfeed.backend.service.RestaurantOwnerService;
import com.deepfeed.backend.service.RestaurantService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/restaurant-owners")
@RequiredArgsConstructor
public class RestaurantOwnerController {

    private final RestaurantOwnerService ownerService;
    private final RestaurantService restaurantService;

    @GetMapping("/{ownerId}")
    public ResponseEntity<RestaurantOwner> getOwnerById(@PathVariable Long ownerId) {
        try {
            RestaurantOwner owner = ownerService.getOwnerById(ownerId);
            return ResponseEntity.ok(owner);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping("/by-user/{userId}")
    public ResponseEntity<RestaurantOwner> getOwnerByUserId(@PathVariable Long userId) {
        try {
            RestaurantOwner owner = ownerService.getOwnerByUserId(userId);
            return ResponseEntity.ok(owner);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/register")
    public ResponseEntity<RestaurantOwner> registerOwner(
            @RequestParam Long userId,
            @RequestParam String phoneNumber,
            @RequestParam String address) {
        try {
            RestaurantOwner owner = ownerService.registerOwner(userId, phoneNumber, address);
            return ResponseEntity.status(HttpStatus.CREATED).body(owner);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @PutMapping("/{ownerId}")
    public ResponseEntity<RestaurantOwner> updateOwner(
            @PathVariable Long ownerId,
            @RequestParam String phoneNumber,
            @RequestParam String address) {
        try {
            RestaurantOwner owner = ownerService.updateOwnerDetails(ownerId, phoneNumber, address);
            return ResponseEntity.ok(owner);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping("/{ownerId}/restaurants/{restaurantId}")
    public ResponseEntity<RestaurantOwner> addRestaurantToOwner(
            @PathVariable Long ownerId,
            @PathVariable Long restaurantId) {
        try {
            RestaurantOwner owner = ownerService.addRestaurantToOwner(ownerId, restaurantId);
            return ResponseEntity.ok(owner);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @DeleteMapping("/{ownerId}/restaurants/{restaurantId}")
    public ResponseEntity<RestaurantOwner> removeRestaurantFromOwner(
            @PathVariable Long ownerId,
            @PathVariable Long restaurantId) {
        try {
            RestaurantOwner owner = ownerService.removeRestaurantFromOwner(ownerId, restaurantId);
            return ResponseEntity.ok(owner);
        } catch (Exception e) {
            return ResponseEntity.badRequest().build();
        }
    }

    @GetMapping("/{ownerId}/restaurants")
    public ResponseEntity<Map<String, Object>> getOwnedRestaurants(@PathVariable Long ownerId) {
        try {
            List<Long> restaurantIds = ownerService.getOwnedRestaurantIds(ownerId);
            Map<String, Object> response = new HashMap<>();
            response.put("ownerId", ownerId);
            response.put("restaurantIds", restaurantIds);
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }
} 