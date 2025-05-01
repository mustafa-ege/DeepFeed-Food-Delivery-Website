package com.deepfeed.backend.service;

import com.deepfeed.backend.exception.ResourceNotFoundException;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.model.dto.AuthRequest;
import com.deepfeed.backend.model.dto.AuthResponse;
import com.deepfeed.backend.model.dto.SignupRequest;
import com.deepfeed.backend.repository.UserRepository;
import jakarta.validation.ValidationException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final Map<UserRole, String> defaultUsernames = new HashMap<>();
    
    // Default default users
    {
        defaultUsernames.put(UserRole.ADMIN, "admin");
        defaultUsernames.put(UserRole.CUSTOMER, "customer");
        defaultUsernames.put(UserRole.RESTAURANT_OWNER, "owner");
        defaultUsernames.put(UserRole.COURIER, "courier");
    }

    @Override
    public AuthResponse login(AuthRequest request) {
        Optional<User> optionalUser = userRepository.findByUsername(request.getUsername());
        
        if (optionalUser.isEmpty()) {
            return AuthResponse.builder()
                    .success(false)
                    .message("Invalid username or password")
                    .build();
        }
        
        User user = optionalUser.get();
        
        // In a real app, you would use a password encoder
        if (!Objects.equals(user.getPasswordHash(), request.getPassword())) {
            return AuthResponse.builder()
                    .success(false)
                    .message("Invalid username or password")
                    .build();
        }
        
        // Check if user is banned
        if (user.isBanned()) {
            String banMessage = "Your account has been banned";
            
            // If it's a temporary ban, show when it expires
            if (user.getBannedUntil() != null) {
                // Check if ban has expired
                if (user.getBannedUntil().after(new Timestamp(System.currentTimeMillis()))) {
                    banMessage += " until " + user.getBannedUntil();
                } else {
                    // Ban has expired, unban the user
                    user.setBanned(false);
                    user.setBannedUntil(null);
                    user.setBanReason(null);
                    userRepository.save(user);
                    
                    // Allow login to continue
                    return AuthResponse.builder()
                            .userId(user.getId())
                            .username(user.getUsername())
                            .name(user.getName())
                            .email(user.getEmail())
                            .role(user.getRole())
                            .success(true)
                            .message("Login successful")
                            .build();
                }
            }
            
            // Add reason if available
            if (user.getBanReason() != null && !user.getBanReason().isEmpty()) {
                banMessage += ". Reason: " + user.getBanReason();
            }
            
            return AuthResponse.builder()
                    .success(false)
                    .message(banMessage)
                    .build();
        }
        
        return AuthResponse.builder()
                .userId(user.getId())
                .username(user.getUsername())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .success(true)
                .message("Login successful")
                .build();
    }

    @Override
    public User signup(SignupRequest request) {
        // Check if username already exists
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new ValidationException("Username already exists");
        }
        
        // Check if email already exists
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ValidationException("Email already exists");
        }
        
        // Create new user
        User user = new User();
        user.setName(request.getName());
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPasswordHash(request.getPassword()); // In a real app, you would hash the password
        user.setRole(request.getRole());
        user.setCreatedAt(new Timestamp(System.currentTimeMillis()));
        
        return userRepository.save(user);
    }

    @Override
    public AuthResponse loginAsDefaultUser(UserRole role) {
        // Get the default username for the specified role
        String defaultUsername = defaultUsernames.get(role);
        
        if (defaultUsername == null) {
            throw new IllegalArgumentException("Invalid role specified");
        }
        
        // Find or create the default user
        User user = userRepository.findByUsername(defaultUsername)
                .orElseGet(() -> createDefaultUser(role));
        
        // Check if user is banned
        if (user.isBanned()) {
            String banMessage = "This account has been banned";
            
            // If it's a temporary ban, show when it expires
            if (user.getBannedUntil() != null) {
                // Check if ban has expired
                if (user.getBannedUntil().after(new Timestamp(System.currentTimeMillis()))) {
                    banMessage += " until " + user.getBannedUntil();
                } else {
                    // Ban has expired, unban the user
                    user.setBanned(false);
                    user.setBannedUntil(null);
                    user.setBanReason(null);
                    userRepository.save(user);
                    
                    // Proceed with login
                    return AuthResponse.builder()
                            .userId(user.getId())
                            .username(user.getUsername())
                            .name(user.getName())
                            .email(user.getEmail())
                            .role(user.getRole())
                            .success(true)
                            .message("Login successful")
                            .build();
                }
            }
            
            // Add reason if available
            if (user.getBanReason() != null && !user.getBanReason().isEmpty()) {
                banMessage += ". Reason: " + user.getBanReason();
            }
            
            return AuthResponse.builder()
                    .success(false)
                    .message(banMessage)
                    .build();
        }
        
        return AuthResponse.builder()
                .userId(user.getId())
                .username(user.getUsername())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .success(true)
                .message("Login successful")
                .build();
    }
    
    private User createDefaultUser(UserRole role) {
        String defaultUsername = defaultUsernames.get(role);
        String defaultEmail = defaultUsername + "@deepfeed.com";
        String defaultName = "Default " + formatRoleName(role);
        
        User user = new User();
        user.setName(defaultName);
        user.setUsername(defaultUsername);
        user.setEmail(defaultEmail);
        user.setPasswordHash(defaultUsername + "123"); // Simple password for demo
        user.setRole(role);
        user.setCreatedAt(new Timestamp(System.currentTimeMillis()));
        
        return userRepository.save(user);
    }
    
    private String formatRoleName(UserRole role) {
        return role.name().substring(0, 1) + role.name().substring(1).toLowerCase().replace('_', ' ');
    }
} 