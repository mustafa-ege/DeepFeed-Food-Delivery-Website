package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Order;

import java.util.List;

public interface OrderService {
    Order placeOrderFromCart(Long customerId, String deliveryAddress);
    List<Order> getOrdersByCustomer(Long customerId);
    Order getOrderById(Long orderId);
}
