package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.stripe.exception.StripeException;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public interface OrderService {

    // Places an order using items from the customer's cart
    // Return the order that is created
    // Does not require any paymemt
    /*Order placeOrderFromCart(Long customerId, String deliveryAddress);*/

    // Order placement with payment
    Order confirmPaidOrderFromCart(Long customerId, String deliveryAddress,String paymentIntentId,String specialInstructions) throws StripeException;

    // Gets all orders for a specific customer
    List<Order> getOrdersByCustomer(Long customerId);

    // Gets all orders for a specific customer by customerId
    List<Order> getOrdersByCustomerId(Long customerId);

    // Gets a specific order by ID
    Order getOrderById(Long orderId);

     // Updates the status of an order
    Order updateOrderStatus(Long orderId, OrderStatus newStatus);
    
    //Updates the status of an order with additional notes
    Order updateOrderStatus(Long orderId, OrderStatus newStatus, String notes);

    // Assigns a courier to an order
    Courier findNearestCourier(Order order);

    /**
     * Assigns a courier to an order
     */
    Order assignCourier(Long orderId, Long courierId);


    // Updates the order status and assigns a courier in one operation
    @Transactional
    Order handleCourierRejection(Long orderId, Long courierId);

    /**
     * Updates the order status and assigns a courier in one operation
     */
    Order updateOrderStatusAndAssignCourier(Long orderId, OrderStatus newStatus, Long courierId);


    // Gets all orders for restaurants owned by a specific restaurant owner
    List<Order> getOrdersByRestaurantOwner(Long ownerUserId);

    List<Order> getOrdersByCourier(Long courierId);

    List<Order> getOrdersByCourierAndOrderStatus(Long courierId, OrderStatus orderStatus);

    List<Order> getOrdersByCourierAndOrderStatuses(Long courierId, List<OrderStatus> statuses);


}