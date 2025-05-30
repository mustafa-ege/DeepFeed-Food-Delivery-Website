package com.deepfeed.backend.service;

import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.model.dto.AuthRequest;
import com.deepfeed.backend.model.dto.AuthResponse;
import com.deepfeed.backend.model.dto.SignupRequest;

public interface AuthService {
    AuthResponse login(AuthRequest request);
    User signup(SignupRequest request);
    AuthResponse loginAsDefaultUser(UserRole role);
    void rejectUser(Long userId, String reason);
    void requestMoreInfo(Long userId, String message);

    /**
     * Initiates the password reset process for a user
     * @param username The username of the user requesting password reset
     * @param email The email of the user requesting password reset
     * @return A response indicating whether the request was successful
     */
    AuthResponse initiatePasswordReset(String username, String email);

    /**
     * Validates a password reset token
     * @param token The reset token to validate
     * @return A response indicating whether the token is valid
     */
    AuthResponse validateResetToken(String token);

    /**
     * Resets a user's password using a valid reset token
     * @param token The reset token
     * @param newPassword The new password
     * @return A response indicating whether the password was reset successfully
     */
    AuthResponse resetPassword(String token, String newPassword);
} 