package com.deepfeed.backend.model;

@Entity
public class OrderItem {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long orderItemId;  // Primary key for OrderItem

    @ManyToOne
    @JoinColumn(name = "menu_item_id", nullable = false)  // Foreign key to MenuItem
    private MenuItem menuItem;  // The menu item in the order

    private int quantity;  // Quantity of the item in the order
    private double priceAtOrder;  // Price of the item at the time the order was placed

    // Getters and Setters
}
