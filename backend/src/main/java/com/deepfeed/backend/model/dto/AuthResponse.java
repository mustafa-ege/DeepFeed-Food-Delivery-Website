package com.deepfeed.backend.model.dto;

import com.deepfeed.backend.model.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AuthResponse {
    private Long userId;
    private String username;
    private String name;
    private String email;
    private UserRole role;
    private String token;
    private boolean success;
    private String message;
    private boolean pendingApproval;
    private boolean needsMoreInfo;
} 