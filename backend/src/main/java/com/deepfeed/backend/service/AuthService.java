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
} 