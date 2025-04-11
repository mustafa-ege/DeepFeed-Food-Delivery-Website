package com.deepfeed.backend.model;

@Entity
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long orderId;  // Primary key for Order

    @ManyToOne
    @JoinColumn(name = "customer_id", nullable = false)  // Foreign key to Customer
    private Customer customer;  // The customer who placed the order

    @OneToMany(cascade = CascadeType.ALL, fetch = FetchType.LAZY)  // One-to-many relationship with OrderItems
    private List<OrderItem> orderItems = new ArrayList<>();  // Items in the order

    private double totalAmount;  // Total price of the order

    private Timestamp orderDate;  // Time when the order was placed

    @Enumerated(EnumType.STRING)
    private OrderStatus orderStatus = OrderStatus.PENDING;  // Order status (PENDING, COMPLETED, etc.)

    // Getters and Setters
}

