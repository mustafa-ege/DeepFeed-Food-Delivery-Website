package com.deepfeed.backend.model;

@Entity
public class Cart {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long cartId;  // Primary key for Cart

    @ManyToOne
    @JoinColumn(name = "customer_id", nullable = false)  // Foreign key to Customer
    private Customer customer;  // The customer who owns the cart

    @OneToMany(cascade = CascadeType.ALL, fetch = FetchType.LAZY)  // Cart has many items (CartItems)
    private List<CartItem> cartItems = new ArrayList<>();  // Items in the cart

    private double totalAmount;  // Total price of the cart

    private boolean isCheckedOut = false;  // Whether the cart has been checked out (converted to an order)

    private Timestamp createdAt;  // Time when the cart was created

    // Getters and Setters
}

