package com.deepfeed.backend.model;

import com.deepfeed.backend.model.enums.UserRole;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.sql.Timestamp;

@Entity
@Data // setters, getters....
@NoArgsConstructor
@AllArgsConstructor
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Table(name = "users") // for Order class
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // SQLite will handle ID generation
    @EqualsAndHashCode.Include
    private Long id;

    @Size(min = 3, max = 50, message = "Name must be between 3 and 50 characters")
    private String name;

    @Column(unique = true, nullable = false)
    @NotNull(message = "Username cannot be null")
    @Size(min = 3, max = 50, message = "Username must be between 3 and 50 characters")
    private String username;

    @Column(unique = true)
    @Email(message = "Please provide a valid email")
    private String email;

    @NotNull(message = "Password cannot be null")
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    private UserRole role;  // Enum to define roles (Customer, Admin, RestaurantOwner)

    private Timestamp createdAt;  // Time when the user was created
    
    // Ban related fields
    private boolean banned = false;
    private Timestamp bannedUntil; // For temporary bans; null for permanent bans or not banned
    private String banReason;

    // Registration approval fields
    private boolean approved = false;
    private Timestamp approvedAt;
    private String rejectionReason;
    
    // Needs more information status
    private boolean needsMoreInfo = false;
    private String requiredInfoMessage;

    // Password reset fields
    private String resetToken;
    private Timestamp resetTokenExpiry;
    private Timestamp lastPasswordReset;
    @Column(columnDefinition = "TEXT")
    private String passwordHistory; // JSON array of last 3 password hashes

    // Password reset attempt tracking
    private int resetAttempts;
    private Timestamp lastResetAttempt;
}
