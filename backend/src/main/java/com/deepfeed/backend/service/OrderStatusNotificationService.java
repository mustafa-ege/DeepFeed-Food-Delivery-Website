package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.enums.OrderStatus;

public interface OrderStatusNotificationService {
    
    /**
     * Sends a notification about order status change to the appropriate chat room
     * 
     * @param order The order that had its status changed
     * @param oldStatus The previous order status
     * @param newStatus The new order status
     * @param notes Additional notes about the status change
     */
    void sendOrderStatusChangeNotification(Order order, OrderStatus oldStatus, OrderStatus newStatus, String notes);
} 