package com.deepfeed.backend.model;

import jakarta.persistence.*;

import java.util.List;

@Entity
public class Customer {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;  // Primary key for Customer

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)  // Foreign key to User (inherits from User)
    private User user;  // Link to User entity

    @OneToMany(mappedBy = "customer")
    private List<Order> orders;  // List of orders placed by the customer

    @OneToOne(mappedBy = "customer", cascade = CascadeType.ALL)  // One active cart for the customer
    private Cart cart;  // The active cart of the customer

    private String address;  // Customer's address
    private String phoneNumber;  // Customer's phone number

    // Getters and Setters
}
