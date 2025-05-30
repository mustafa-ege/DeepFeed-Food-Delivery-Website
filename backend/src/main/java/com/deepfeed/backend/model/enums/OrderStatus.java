package com.deepfeed.backend.model.enums;

public enum OrderStatus {
    PENDING, // Order placed by customer, not yet paid
    CONFIRMED,          // Accepted by the restaurant
    REJECTED,           // Rejected by the restaurant
    IN_PREPARATION,     // Restaurant is preparing the order
    READY_FOR_PICKUP,   // Ready for pickup/delivery
    DELAYED,            // Order is delayed due to some issue
    ASSIGNED_TO_COURIER,// Courier has been assigned but not picked up yet
    PICKED_UP,          // Courier picked up the order
    DELIVERED,          // Delivered to the customer
    CANCELLED,          // Cancelled by customer or restaurant
    REFUNDED            // Order has been refunded to the customer
}
