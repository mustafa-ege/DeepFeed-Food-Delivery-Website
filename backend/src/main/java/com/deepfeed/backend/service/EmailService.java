package com.deepfeed.backend.service;

public interface EmailService {
    void sendPasswordResetEmail(String to, String resetToken);
    void sendPasswordResetConfirmationEmail(String to);
} 