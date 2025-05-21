package com.deepfeed.backend.service;

import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.dto.UserUpdateRequest;
import com.deepfeed.backend.model.enums.UserRole;

import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

public interface UserService {
    User createUser(User user);
    Optional<User> getUserById(Long id);
    Optional<User> getUserByUsername(String username);
    Optional<User> getUserByEmail(String email);
    List<User> getAllUsers();
    List<User> getUsersByRole(UserRole role);
    User updateUser(Long id, UserUpdateRequest updateRequest);
    User updateUserRole(Long id, UserRole role);
    User resetPassword(Long id, String newPassword);
    User banUser(Long id, String reason, Timestamp until);
    User unbanUser(Long id);
    User addDefaultUser();
    void deleteUser(Long id);
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
    
    /**
     * Gets or creates a system user for automated messages like order status updates
     * @return The system user
     */
    User getSystemUser();
}