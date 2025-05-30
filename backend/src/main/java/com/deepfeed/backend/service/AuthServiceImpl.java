package com.deepfeed.backend.service;

import com.deepfeed.backend.exception.ResourceNotFoundException;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.model.dto.AuthRequest;
import com.deepfeed.backend.model.dto.AuthResponse;
import com.deepfeed.backend.model.dto.SignupRequest;
import com.deepfeed.backend.repository.*;
import jakarta.validation.ValidationException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.mindrot.jbcrypt.BCrypt;
import org.springframework.beans.factory.annotation.Value;
import java.util.UUID;
import java.util.List;
import java.util.ArrayList;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.mail.MessagingException;

import java.sql.Timestamp;
import java.util.HashMap;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;
    private final RestaurantOwnerRepository restaurantOwnerRepository;
    private final CourierRepository courierRepository;
    private final Map<UserRole, String> defaultUsernames = new HashMap<>();
    private final EmailService emailService;
    private final ObjectMapper objectMapper;
    
    @Value("${app.password-reset.token-expiry-hours:1}")
    private int tokenExpiryHours;

    @Value("${app.password-reset.max-attempts-per-hour:3}")
    private int maxAttemptsPerHour;
    
    // Default default users
    {
        defaultUsernames.put(UserRole.ADMIN, "admin");
        defaultUsernames.put(UserRole.CUSTOMER, "customer");
        defaultUsernames.put(UserRole.RESTAURANT_OWNER, "owner");
        defaultUsernames.put(UserRole.COURIER, "courier");
    }

    @Override
    @Transactional
    public AuthResponse login(AuthRequest request) {
        Optional<User> optionalUser = userRepository.findByUsername(request.getUsername());
        
        if (optionalUser.isEmpty()) {
            return AuthResponse.builder()
                    .success(false)
                    .message("Invalid username or password")
                    .build();
        }
        
        User user = optionalUser.get();
        
        // Verify password using BCrypt
        if (!BCrypt.checkpw(request.getPassword(), user.getPasswordHash())) {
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

        // Check if user needs to provide more information
        if (user.isNeedsMoreInfo()) {
            String infoMessage = "Your registration requires additional information";
            
            // Add the specific message if available
            if (user.getRequiredInfoMessage() != null && !user.getRequiredInfoMessage().isEmpty()) {
                infoMessage += ": " + user.getRequiredInfoMessage();
            }
            
            // Save the message for the response
            String finalMessage = infoMessage + ". Please register again to provide the required information.";
            
            // Delete the user that needs more information
            // First delete any role-specific entities
            switch (user.getRole()) {
                case CUSTOMER:
                    customerRepository.findByUser(user).ifPresent(customerRepository::delete);
                    break;
                case RESTAURANT_OWNER:
                    restaurantOwnerRepository.findByUser(user).ifPresent(restaurantOwnerRepository::delete);
                    break;
                case COURIER:
                    courierRepository.findByUser(user).ifPresent(courierRepository::delete);
                    break;
                default:
                    // No special handling for ADMIN
                    break;
            }
            
            // Delete the user - no need to keep track of it since we'll require a new registration
            userRepository.delete(user);
            
            return AuthResponse.builder()
                    .success(false)
                    .message(finalMessage)
                    .needsMoreInfo(true) // Add flag to indicate more info was needed but user is now deleted
                    .build();
        }

        // Check if user registration is approved (only for non-customer roles)
        if (user.getRole() != UserRole.CUSTOMER && !user.isApproved()) {
            return AuthResponse.builder()
                    .success(false)
                    .message("Your registration is pending approval by the administrator.")
                    .pendingApproval(true) // Adding a flag to indicate pending approval
                    .build();
        }

        // If user is rejected, add rejection reason if available
        if (user.getRole() != UserRole.CUSTOMER && !user.isApproved() && user.getRejectionReason() != null) {
            return AuthResponse.builder()
                    .success(false)
                    .message("Your registration was rejected. Reason: " + user.getRejectionReason())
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
        // Check if username already exists - but could be a "ghost" record from a rejected user
        if (userRepository.existsByUsername(request.getUsername())) {
            // Get the existing user to see if it was a failed user record
            Optional<User> existingUser = userRepository.findByUsername(request.getUsername());
            
            // If user exists but was rejected (or is in an inconsistent state), remove it first
            if (existingUser.isPresent()) {
                User user = existingUser.get();
                if (user.getRejectionReason() != null && !user.isApproved()) {
                    // This appears to be a rejected user that wasn't properly cleaned up
                    // Delete it so the new registration can proceed
                    userRepository.delete(user);
                } else {
                    // This is a valid existing user
                    throw new ValidationException("Username already exists");
                }
            } else {
                // User appears in exists check but not in find - database inconsistency
                throw new ValidationException("Username already exists");
            }
        }
        
        // Check if email already exists
        if (userRepository.existsByEmail(request.getEmail())) {
            // Similar to username, check if it's a rejected user
            Optional<User> existingUser = userRepository.findByEmail(request.getEmail());
            
            if (existingUser.isPresent()) {
                User user = existingUser.get();
                if (user.getRejectionReason() != null && !user.isApproved()) {
                    // This appears to be a rejected user that wasn't properly cleaned up
                    userRepository.delete(user);
                } else {
                    throw new ValidationException("Email already exists");
                }
            } else {
                throw new ValidationException("Email already exists");
            }
        }
        
        // Create new user
        User user = new User();
        user.setName(request.getName());
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPasswordHash(BCrypt.hashpw(request.getPassword(), BCrypt.gensalt()));
        user.setRole(request.getRole());
        user.setCreatedAt(new Timestamp(System.currentTimeMillis()));
        
        // Auto-approve customers, but restaurant owners and couriers need admin approval
        if (request.getRole() == UserRole.CUSTOMER) {
            user.setApproved(true);
            user.setApprovedAt(new Timestamp(System.currentTimeMillis()));
        } else {
            user.setApproved(false);
            user.setApprovedAt(null);
        }
        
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
        // Hash the default password
        user.setPasswordHash(BCrypt.hashpw(defaultUsername + "123", BCrypt.gensalt()));
        user.setRole(role);
        user.setCreatedAt(new Timestamp(System.currentTimeMillis()));
        user.setApproved(true); // Default users are automatically approved
        user.setApprovedAt(new Timestamp(System.currentTimeMillis()));
        
        return userRepository.save(user);
    }
    
    private String formatRoleName(UserRole role) {
        return role.name().substring(0, 1) + role.name().substring(1).toLowerCase().replace('_', ' ');
    }

    @Override
    public void rejectUser(Long userId, String reason) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        // Delete the rejected user completely instead of just marking them as rejected
        userRepository.delete(user);
    }
    
    @Override
    public void requestMoreInfo(Long userId, String message) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        
        // Set the user as needing more information
        user.setNeedsMoreInfo(true);
        user.setRequiredInfoMessage(message);
        user.setApproved(false); // Ensure they're not approved until they provide info
        
        userRepository.save(user);
    }

    @Override
    @Transactional
    public AuthResponse initiatePasswordReset(String username, String email) {
        Optional<User> optionalUser = userRepository.findByUsername(username);
        
        // Check if user exists with the given username
        if (optionalUser.isEmpty()) {
            return AuthResponse.builder()
                    .success(false)
                    .message("Username and email do not match.")
                    .build();
        }

        User user = optionalUser.get();
        
        // Verify that the email matches the username
        if (!user.getEmail().equalsIgnoreCase(email)) {
            return AuthResponse.builder()
                    .success(false)
                    .message("Username and email do not match.")
                    .build();
        }

        // Check rate limiting
        if (user.getLastResetAttempt() != null) {
            long hoursSinceLastAttempt = (System.currentTimeMillis() - user.getLastResetAttempt().getTime()) / (60 * 60 * 1000);
            if (hoursSinceLastAttempt < 1 && user.getResetAttempts() >= maxAttemptsPerHour) {
                return AuthResponse.builder()
                        .success(false)
                        .message("Too many reset attempts. Please try again later.")
                        .build();
            }
        }

        // Generate reset token
        String resetToken = UUID.randomUUID().toString() + "_" + System.currentTimeMillis();
        Timestamp expiryTime = new Timestamp(System.currentTimeMillis() + (tokenExpiryHours * 60 * 60 * 1000));

        // Update user
        user.setResetToken(resetToken);
        user.setResetTokenExpiry(expiryTime);
        user.setResetAttempts(user.getResetAttempts() + 1);
        user.setLastResetAttempt(new Timestamp(System.currentTimeMillis()));
        userRepository.save(user);

        // Send email
        try {
            emailService.sendPasswordResetEmail(user.getEmail(), resetToken, user.getName());
        } catch (MessagingException e) {
            // Log the error but don't expose it to the user
            return AuthResponse.builder()
                    .success(false)
                    .message("Failed to send reset email. Please try again later.")
                    .build();
        }

        return AuthResponse.builder()
                .success(true)
                .message("Password reset instructions have been sent to your email.")
                .build();
    }

    @Override
    public AuthResponse validateResetToken(String token) {
        Optional<User> optionalUser = userRepository.findByResetToken(token);
        
        if (optionalUser.isEmpty()) {
            return AuthResponse.builder()
                    .success(false)
                    .message("Invalid or expired reset token.")
                    .build();
        }

        User user = optionalUser.get();
        Timestamp now = new Timestamp(System.currentTimeMillis());

        if (user.getResetTokenExpiry().before(now)) {
            return AuthResponse.builder()
                    .success(false)
                    .message("Reset token has expired.")
                    .build();
        }

        return AuthResponse.builder()
                .success(true)
                .message("Token is valid.")
                .build();
    }

    @Override
    @Transactional
    public AuthResponse resetPassword(String token, String newPassword) {
        Optional<User> optionalUser = userRepository.findByResetToken(token);
        
        if (optionalUser.isEmpty()) {
            return AuthResponse.builder()
                    .success(false)
                    .message("Invalid or expired reset token.")
                    .build();
        }

        User user = optionalUser.get();
        Timestamp now = new Timestamp(System.currentTimeMillis());

        if (user.getResetTokenExpiry().before(now)) {
            return AuthResponse.builder()
                    .success(false)
                    .message("Reset token has expired.")
                    .build();
        }

        // Check password history
        try {
            List<String> passwordHistory = user.getPasswordHistory() != null ?
                    objectMapper.readValue(user.getPasswordHistory(), new TypeReference<List<String>>() {}) :
                    new ArrayList<>();

            // Check if new password matches any of the last 3 passwords
            for (String oldHash : passwordHistory) {
                if (BCrypt.checkpw(newPassword, oldHash)) {
                    return AuthResponse.builder()
                            .success(false)
                            .message("New password cannot be the same as any of your last 3 passwords.")
                            .build();
                }
            }

            // Hash the new password
            String hashedPassword = BCrypt.hashpw(newPassword, BCrypt.gensalt());

            // Update password history
            passwordHistory.add(0, hashedPassword);
            if (passwordHistory.size() > 3) {
                passwordHistory = passwordHistory.subList(0, 3);
            }

            // Update user
            user.setPasswordHash(hashedPassword);
            user.setPasswordHistory(objectMapper.writeValueAsString(passwordHistory));
            user.setLastPasswordReset(now);
            user.setResetToken(null);
            user.setResetTokenExpiry(null);
            userRepository.save(user);

            return AuthResponse.builder()
                    .success(true)
                    .message("Password has been reset successfully.")
                    .build();

        } catch (Exception e) {
            return AuthResponse.builder()
                    .success(false)
                    .message("An error occurred while resetting your password. Please try again.")
                    .build();
        }
    }
} 