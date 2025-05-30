package com.deepfeed.backend.service;

import com.deepfeed.backend.model.ChatRoom;
import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.Message;
import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.repository.CourierRepository;
import com.deepfeed.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class OrderStatusNotificationServiceImpl implements OrderStatusNotificationService {

    private final ChatService chatService;
    private final UserService userService;
    private final UserRepository userRepository;
    private final CourierRepository courierRepository;

    @Override
    @Transactional
    public void sendOrderStatusChangeNotification(Order order, OrderStatus oldStatus, OrderStatus newStatus, String notes) {
        // First, update chat room participants if needed
        ChatRoom chatRoom;
        
        // For READY_FOR_PICKUP status, make sure all registered couriers are added to the chat room
        if (newStatus == OrderStatus.READY_FOR_PICKUP) {
            System.out.println("Order status is READY_FOR_PICKUP, updating chat room participants");
            chatRoom = chatService.updateChatRoomParticipants(order);
        } else {
            // For other statuses, just get or create the chat room as normal
            chatRoom = chatService.getChatRoomByOrder(order);
        }
        
        // Get the system user for automated notifications
        User systemUser = userService.getSystemUser();
        
        // Determine who should receive the notification based on the new status
        Set<User> recipients = determineRecipients(order, newStatus);
        
        if (recipients.isEmpty()) {
            System.out.println("No recipients found for notification, skipping");
            return; // No recipients to notify
        }
        
        // Log all recipients
        System.out.println("Sending notification to " + recipients.size() + " recipients:");
        for (User recipient : recipients) {
            System.out.println(" - " + recipient.getName() + " (ID: " + recipient.getId() + ", Role: " + recipient.getRole() + ")");
        }
        
        // Build notification message
        String message = buildStatusChangeMessage(order, oldStatus, newStatus, notes);
        
        // Send the notification only to specific recipients in the chat room
        chatService.sendMessageToRecipients(chatRoom, systemUser, recipients, message);
    }
    
    /**
     * Determines which users should receive the notification based on the order status
     */
    private Set<User> determineRecipients(Order order, OrderStatus status) {
        Set<User> recipients = new HashSet<>();
        User customerUser = order.getCustomer().getUser();
        User restaurantUser = userRepository.findById(order.getRestaurant().getUserId())
                .orElse(null);
        User courierUser = order.getCourier() != null ? order.getCourier().getUser() : null;
        
        switch (status) {
            case PENDING:
                // Send to restaurant for new orders
                if (restaurantUser != null) {
                    recipients.add(restaurantUser);
                }
                break;
                
            case CONFIRMED:
            case REJECTED:
            case IN_PREPARATION:
                // Only send to customer
                recipients.add(customerUser);
                break;
                
            case READY_FOR_PICKUP:
                // Send to customer and all couriers registered to this restaurant
                recipients.add(customerUser);
                
                // Get all couriers registered with this restaurant
                Set<Courier> registeredCouriers = courierRepository.findByRegisteredRestaurants_Id(order.getRestaurant().getId());
                System.out.println("Found " + registeredCouriers.size() + " registered couriers for restaurant " + order.getRestaurant().getId());
                for (Courier courier : registeredCouriers) {
                    recipients.add(courier.getUser());
                    System.out.println("Adding courier: " + courier.getUser().getName() + " to recipients");
                }
                break;
                
            case DELAYED:
                // Send to customer and courier
                recipients.add(customerUser);
                if (courierUser != null) {
                    recipients.add(courierUser);
                }
                break;
                
            case ASSIGNED_TO_COURIER:
                // Send to customer and restaurant owner (courier already knows they accepted it)
                recipients.add(customerUser);
                if (restaurantUser != null) {
                    recipients.add(restaurantUser);
                }
                break;
                
            case PICKED_UP:
            case DELIVERED:
                // Send to customer and restaurant owner (courier already knows they did this action)
                recipients.add(customerUser);
                if (restaurantUser != null) {
                    recipients.add(restaurantUser);
                }
                break;
                
            case CANCELLED:
                // Send to everyone
                recipients.add(customerUser);
                if (restaurantUser != null) {
                    recipients.add(restaurantUser);
                }
                if (courierUser != null) {
                    recipients.add(courierUser);
                }
                break;
                
            case REFUNDED:
                // Send to customer and restaurant owner
                recipients.add(customerUser);
                if (restaurantUser != null) {
                    recipients.add(restaurantUser);
                }
                break;
        }
        
        return recipients;
    }
    
    /**
     * Builds an appropriate status change message based on the status transition
     */
    private String buildStatusChangeMessage(Order order, OrderStatus oldStatus, OrderStatus newStatus, String notes) {
        StringBuilder messageBuilder = new StringBuilder();
        
        messageBuilder.append("🔔 *Order Status Update* 🔔\n");
        messageBuilder.append("Order #").append(order.getOrderId()).append(": ");
        if (oldStatus != null) {
            messageBuilder.append("Status changed from ").append(formatStatus(oldStatus));
            messageBuilder.append(" to ").append(formatStatus(newStatus)).append("\n");
        } else {
            messageBuilder.append("New order received with status ").append(formatStatus(newStatus)).append("\n");
        }
        
        // Add context-specific message based on the new status
        switch (newStatus) {
            case CONFIRMED -> messageBuilder.append("✅ The restaurant has confirmed order #").append(order.getOrderId()).append(".");
            case REJECTED -> messageBuilder.append("❌ The restaurant has rejected order #").append(order.getOrderId()).append(".");
            case IN_PREPARATION -> messageBuilder.append("👨‍🍳 Order #").append(order.getOrderId()).append(" is now being prepared.");
            case READY_FOR_PICKUP -> messageBuilder.append("📦 Order #").append(order.getOrderId()).append(" is ready for pickup.");
            case ASSIGNED_TO_COURIER -> {
                if (order.getCourier() != null) {
                    messageBuilder.append("🛵 Order #").append(order.getOrderId())
                            .append(" has been assigned to courier: ")
                            .append(order.getCourier().getUser().getName()).append(".");
                } else {
                    messageBuilder.append("🛵 Order #").append(order.getOrderId()).append(" has been assigned to a courier.");
                }
            }
            case PICKED_UP -> messageBuilder.append("🚚 Order #").append(order.getOrderId()).append(" has been picked up by the courier.");
            case DELIVERED -> messageBuilder.append("🏠 Order #").append(order.getOrderId()).append(" has been delivered.");
            case DELAYED -> messageBuilder.append("⏰ Order #").append(order.getOrderId()).append(" has been delayed.");
            case CANCELLED -> messageBuilder.append("🚫 Order #").append(order.getOrderId()).append(" has been cancelled.");
            case PENDING -> messageBuilder.append("⏳ Order #").append(order.getOrderId()).append(" is pending confirmation.");
            case REFUNDED -> messageBuilder.append("💰 Order #").append(order.getOrderId()).append(" has been refunded.");
        }
        
        // Add notes if provided and they contain valuable information
        if (notes != null && !notes.isEmpty() && 
            !notes.equals("Courier " + (order.getCourier() != null ? order.getCourier().getUser().getName() : "") + " has accepted this order.")) {
            messageBuilder.append("\n\nAdditional Information: ").append(notes);
        }
        
        return messageBuilder.toString();
    }
    
    /**
     * Format the status to be more readable
     */
    private String formatStatus(OrderStatus status) {
        if (status == null) {
            return "N/A";
        }
        
        return switch (status) {
            case PENDING -> "Pending";
            case CONFIRMED -> "Confirmed";
            case REJECTED -> "Rejected";
            case IN_PREPARATION -> "In Preparation";
            case READY_FOR_PICKUP -> "Ready for Pickup";
            case ASSIGNED_TO_COURIER -> "Assigned to Courier";
            case PICKED_UP -> "Picked Up";
            case DELIVERED -> "Delivered";
            case DELAYED -> "Delayed";
            case CANCELLED -> "Cancelled";
            case REFUNDED -> "Refunded";
        };
    }
} 