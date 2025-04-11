package com.deepfeed.backend.model;

import com.deepfeed.backend.model.enums.UserRole;
import jakarta.persistence.*;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "users") // for Order class
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)  // SQLite will handle ID generation
    private Long id;

    @NotNull(message = "Username cannot be null")
    @Size(min = 3, max = 50, message = "Username must be between 3 and 50 characters")
    private String name;

    @Column(unique = true)
    @Email(message = "Please provide a valid email")
    private String email;

    @NotNull(message = "Password cannot be null")
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    private UserRole role;  // Enum to define roles (Customer, Admin, RestaurantOwner)

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public UserRole getRole() {
        return role;
    }
    public void setRole(UserRole role) {
        this.role = role;
    }
}
