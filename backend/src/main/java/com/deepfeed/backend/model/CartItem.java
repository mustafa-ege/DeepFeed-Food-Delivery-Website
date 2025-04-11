package com.deepfeed.backend.model;

@Entity
public class CartItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long cartItemId;  // Primary key for CartItem

    @ManyToOne
    @JoinColumn(name = "menu_item_id", nullable = false)  // Foreign key to MenuItem
    private MenuItem menuItem;  // The food item in the cart

    private int quantity;  // Quantity of the menu item in the cart
    private double priceAtCart;  // Price of the item at the time it was added to the cart

    // Getters and Setters
}
