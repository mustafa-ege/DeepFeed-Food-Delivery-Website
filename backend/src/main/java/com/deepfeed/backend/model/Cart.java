package com.deepfeed.backend.model;

import com.fasterxml.jackson.annotation.JsonManagedReference;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.List;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "carts") // for Order class
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class Cart {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;  // Primary key for Cart

    @OneToOne
    @JoinColumn(name = "customer_id", nullable = false)  // Foreign key to Customer
    private Customer customer;  // The customer who owns the cart

    @OneToMany(mappedBy = "cart", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.LAZY)
    @JsonManagedReference
    private List<CartItem> cartItems = new ArrayList<>();

    private BigDecimal totalAmount;  // Total price of the cart

    private Integer totalCalories;

    private boolean isCheckedOut = false;  // Whether the cart has been checked out (converted to an order)

    private Timestamp createdAt;  // Time when the cart was created
    private Timestamp updatedAt;

    // Getters and Setters
}

