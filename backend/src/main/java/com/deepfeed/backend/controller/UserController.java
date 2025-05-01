package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.dto.UserUpdateRequest;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.repository.CourierRepository;
import com.deepfeed.backend.service.UserService;
import com.deepfeed.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.sql.Timestamp;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final UserRepository userRepository;
    private final CourierRepository courierRepository;

    @PostMapping
    public ResponseEntity<User> createUser(@RequestBody User user) {
        return ResponseEntity.ok(userService.createUser(user));
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        return userService.getUserById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @GetMapping("/role/{role}")
    public ResponseEntity<List<User>> getUsersByRole(@PathVariable UserRole role) {
        return ResponseEntity.ok(userService.getUsersByRole(role));
    }

    @PutMapping("/{id}")
    public ResponseEntity<User> updateUser(@PathVariable Long id, @RequestBody UserUpdateRequest updateRequest) {
        return ResponseEntity.ok(userService.updateUser(id, updateRequest));
    }

    @PatchMapping("/{id}/role")
    public ResponseEntity<User> updateUserRole(@PathVariable Long id, @RequestBody UserRole role) {
        return ResponseEntity.ok(userService.updateUserRole(id, role));
    }

    @PatchMapping("/{id}/reset-password")
    public ResponseEntity<User> resetUserPassword(@PathVariable Long id, @RequestBody String newPassword) {
        return ResponseEntity.ok(userService.resetPassword(id, newPassword));
    }

    @PostMapping("/{id}/ban")
    public ResponseEntity<User> banUser(
            @PathVariable Long id, 
            @RequestBody Map<String, Object> banRequest) {
        
        String reason = (String) banRequest.get("reason");
        
        // For temporary ban, a timestamp is provided
        Timestamp until = null;
        if (banRequest.containsKey("until")) {
            String untilStr = (String) banRequest.get("until");
            if (untilStr != null && !untilStr.isEmpty()) {
                until = Timestamp.valueOf(untilStr);
            }
        }
        
        // If permanent is true, set until to null
        Boolean permanent = (Boolean) banRequest.get("permanent");
        if (permanent != null && permanent) {
            until = null;
        }
        
        return ResponseEntity.ok(userService.banUser(id, reason, until));
    }

    @PostMapping("/{id}/unban")
    public ResponseEntity<User> unbanUser(@PathVariable Long id) {
        return ResponseEntity.ok(userService.unbanUser(id));
    }

    @GetMapping("/{id}/create-courier-profile")
    public ResponseEntity<Void> createCourierProfile(@PathVariable Long id) {
        try {
            Optional<User> userOpt = userService.getUserById(id);
            
            if (userOpt.isEmpty()) {
                return ResponseEntity.notFound().build();
            }
            
            User user = userOpt.get();
            
            // Only create a courier profile if the user has the COURIER role
            if (user.getRole() != UserRole.COURIER) {
                return ResponseEntity.badRequest().build();
            }
            
            // Create a courier entity for this user
            Courier courier = new Courier();
            courier.setUser(user);
            courier.setVehicleDetails("Not specified");
            courier.setAverageRating(4.0);
            courier.setCurrentLocation("Not set");
            courier.setIsAvailable(false);
            courier.setAvailabilityStatus(CourierAvailabilityStatus.UNAVAILABLE);
            courier.setPhoneNumber("Not provided");
            
            courierRepository.save(courier);
            
            return ResponseEntity.ok().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/search")
    public ResponseEntity<List<User>> searchUsers(@RequestParam("query") String query) {
        List<User> users = userRepository.findByNameContainingIgnoreCaseOrUsernameContainingIgnoreCase(query, query);
        return ResponseEntity.ok(users);
    }
}

