package com.deepfeed.backend.model.enums;

public enum OrderStatus {
    PENDING,      // Order placed by customer, not yet accepted
    CONFIRMED,    // Accepted by the restaurant
    PREPARING,    // Restaurant is preparing the order
    READY_FOR_PICKUP, // Ready for pickup/delivery
    ASSIGNED_TO_COURIER,// Courier has been assigned but not picked up yet
    PICKED_UP,    // Courier picked up the order
    DELIVERED,    // Delivered to the customer
    CANCELLED     // Cancelled by customer or restaurant
}
