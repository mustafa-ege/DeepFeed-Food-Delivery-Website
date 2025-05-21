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
    
    /**
     * Gets all users pending approval
     * @return List of users with pending approval
     */
    List<User> getPendingApprovalUsers();
    
    /**
     * Approves a user registration
     * @param id The user ID to approve
     * @return The approved user
     */
    User approveUser(Long id);
    
    /**
     * Rejects a user registration
     * @param id The user ID to reject
     * @param reason The reason for rejection
     * @return The rejected user
     */
    User rejectUser(Long id, String reason);
    
    /**
     * Requests more information from a user before making an approval decision
     * @param id The user ID to request info from
     * @param message The message specifying what additional information is needed
     * @return The updated user
     */
    User requestMoreInfo(Long id, String message);
}