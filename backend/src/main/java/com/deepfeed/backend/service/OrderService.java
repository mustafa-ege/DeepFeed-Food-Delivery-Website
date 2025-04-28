package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.enums.OrderStatus;

import java.util.List;

public interface OrderService {
    /**
     * Places an order using items from the customer's cart
     */
    Order placeOrderFromCart(Long customerId, String deliveryAddress);

    /**
     * Gets all orders for a specific customer
     */
    List<Order> getOrdersByCustomer(Long customerId);

    /**
     * Gets a specific order by ID
     */
    Order getOrderById(Long orderId);

    /**
     * Updates the status of an order
     */
    Order updateOrderStatus(Long orderId, OrderStatus newStatus);

    /**
     * Assigns a courier to an order
     */
    Order assignCourier(Long orderId, Long courierId);

    /**
     * Updates the order status and assigns a courier in one operation
     */
    Order updateOrderStatusAndAssignCourier(Long orderId, OrderStatus newStatus, Long courierId);

    /**
     * Gets all orders for a specific restaurant
     */
    List<Order> getOrdersByRestaurantId(Long restaurantId);

    /**
     * Updates an order (used for updating fields other than just status)
     */
    Order updateOrder(Order order);
}