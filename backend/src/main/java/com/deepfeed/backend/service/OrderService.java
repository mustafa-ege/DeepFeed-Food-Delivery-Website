package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.enums.OrderStatus;

import java.util.List;

public interface OrderService {
    Order placeOrderFromCart(Long customerId, String deliveryAddress);
    List<Order> getOrdersByCustomer(Long customerId);
    Order getOrderById(Long orderId);
    Order updateOrderStatus(Long orderId, OrderStatus newStatus);
}
