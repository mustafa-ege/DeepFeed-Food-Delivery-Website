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
     * Updates the status of an order with additional notes
     */
    Order updateOrderStatus(Long orderId, OrderStatus newStatus, String notes);

    /**
     * Assigns a courier to an order
     */
    Order assignCourier(Long orderId, Long courierId);

    /**
     * Updates the order status and assigns a courier in one operation
     */
    Order updateOrderStatusAndAssignCourier(Long orderId, OrderStatus newStatus, Long courierId);

    /**
     * Gets all orders for restaurants owned by a specific restaurant owner
     */
    List<Order> getOrdersByRestaurantOwner(Long ownerUserId);

    List<Order> getOrdersByCourier(Long courierId);

    List<Order> getOrdersByCourierAndOrderStatus(Long courierId, OrderStatus orderStatus);

    List<Order> getOrdersByCourierAndOrderStatuses(Long courierId, List<OrderStatus> statuses);

}