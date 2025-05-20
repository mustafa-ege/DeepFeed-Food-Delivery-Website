package com.deepfeed.backend.service;

public interface PasswordResetService {
    void requestPasswordReset(String email);
    void validateResetToken(String token);
    void resetPassword(String token, String newPassword);
} 