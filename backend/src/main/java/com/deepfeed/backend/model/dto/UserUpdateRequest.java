package com.deepfeed.backend.model.dto;

import com.deepfeed.backend.model.enums.UserRole;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.sql.Timestamp;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserUpdateRequest {
    private String name;
    private String username;
    private String email;
    private UserRole role;
    private String password; // Optional, only if changing password
    
    // Ban related fields
    private Boolean banned;
    private Timestamp bannedUntil; // null for permanent ban
    private String banReason;
} 