package com.deepfeed.backend.service;
import com.deepfeed.backend.model.*;
import com.deepfeed.backend.model.dto.OrderConfirmationRequest;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.model.enums.PaymentStatus;
//import com.deepfeed.backend.model.helper.DistanceUtil;
import com.deepfeed.backend.repository.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import com.deepfeed.backend.model.dto.OrderConfirmationRequest;
import com.stripe.model.PaymentIntent;
import com.stripe.exception.StripeException;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final CustomerRepository customerRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final MenuItemRepository menuItemRepository;
    private final RestaurantRepository restaurantRepository;
    private final RestaurantOwnerService restaurantOwnerService;
    private final CourierRepository courierRepository;
    private CourierService courierService;
    private final OrderStatusNotificationService orderStatusNotificationService;
    private final PaymentRepository paymentRepository;
    private final OrderItemRepository orderItemRepository;

    @Override
    @Transactional
    public Order confirmPaidOrderFromCart(Long customerId, String deliveryAddress, String paymentIntentId,String specialInstructions) throws StripeException {
        if (deliveryAddress == null || deliveryAddress.trim().isEmpty()) {
            throw new IllegalArgumentException("Delivery address is required");
        }

        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new EntityNotFoundException("Customer not found"));

        Cart cart = cartRepository.findByCustomerWithItems(customer)
                .orElseThrow(() -> new IllegalStateException("No active cart"));

        if (cart.getCartItems() == null || cart.getCartItems().isEmpty()) {
            throw new IllegalStateException("Cart is empty");
        }

        PaymentIntent intent = PaymentIntent.retrieve(paymentIntentId);
        if (!"succeeded".equals(intent.getStatus())) {
            throw new IllegalStateException("Payment not completed");
        }

        Order order = new Order();
        order.setCustomer(customer);

        Long restaurantId = cart.getCartItems().get(0).getMenuItem().getRestaurantId();
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new EntityNotFoundException("Restaurant not found"));
        order.setRestaurant(restaurant);

        order.setOrderStatus(OrderStatus.PENDING);
        order.setPaymentStatus(PaymentStatus.PAID);
        order.setSpecialInstructions(specialInstructions);
        order.setDeliveryAddress(deliveryAddress);
        order.setPlacedAt(Timestamp.from(Instant.now()));

        BigDecimal totalAmount = BigDecimal.ZERO;
        int totalCalories = 0;

        List<OrderItem> orderItems = new ArrayList<>();

        //Save early to get order ID
        Order savedOrder = orderRepository.save(order);

        // Convert cart items to order items
        for (CartItem cartItem : cart.getCartItems()) {
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(savedOrder);
            orderItem.setMenuItem(cartItem.getMenuItem());
            orderItem.setQuantity(cartItem.getQuantity());
            // USE priceAtCart from CartItem, not MenuItem live price
            orderItem.setPriceAtOrder(cartItem.getPriceAtCart());

            BigDecimal itemSubtotal = orderItem.getPriceAtOrder()
                    .multiply(BigDecimal.valueOf(orderItem.getQuantity()));
            orderItem.setSubtotal(itemSubtotal);

            if (cartItem.getMenuItem() != null && cartItem.getMenuItem().getCalories() != null) {
                orderItem.setCalories(cartItem.getMenuItem().getCalories());
                totalCalories += cartItem.getMenuItem().getCalories() * cartItem.getQuantity();
            }

            totalAmount = totalAmount.add(itemSubtotal);
            orderItems.add(orderItem);
            orderItemRepository.save(orderItem);
        }

        savedOrder.setOrderItems(orderItems);
        savedOrder.setTotalAmount(totalAmount);
        savedOrder.setTotalCalories(totalCalories);
        savedOrder = orderRepository.save(savedOrder);

        Payment payment = new Payment();
        payment.setOrder(savedOrder);
        payment.setAmount(BigDecimal.valueOf(intent.getAmount()).divide(BigDecimal.valueOf(100)));
        payment.setPaymentMethod("card"); // TODO
        payment.setTransactionId(intent.getId());
        payment.setStatus(intent.getStatus());
        payment.setCreatedAt(LocalDateTime.now());
        paymentRepository.save(payment);

        // Clear the cart after placing the order
        cartItemRepository.deleteAll(cart.getCartItems());
        cart.getCartItems().clear();
        cart.setTotalAmount(BigDecimal.ZERO);
        cart.setTotalCalories(0);
        cart.setCheckedOut(true);
        cartRepository.save(cart);

        savedOrder.getCustomer().getUser().getUsername();
        savedOrder.getRestaurant().getName();
        for (OrderItem item : savedOrder.getOrderItems()) {
            item.getMenuItem().getName();
        }

        // Send notification about the new order
        orderStatusNotificationService.sendOrderStatusChangeNotification(
                savedOrder, null, OrderStatus.PENDING,
                "New order #" + savedOrder.getOrderId() + " has been placed"
        );

        return savedOrder;
    }


    // Places order without any payment required
    /*@Override
    @Transactional
    public Order placeOrderFromCart(Long customerId, String deliveryAddress)
    {
        if (deliveryAddress == null || deliveryAddress.trim().isEmpty()) {
            throw new IllegalArgumentException("Delivery address is required");
        }

        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new EntityNotFoundException("Customer not found"));

        Cart cart = cartRepository.findByCustomerWithItems(customer)
                .orElseThrow(() -> new IllegalStateException("No active cart"));

        if (cart.getCartItems() == null || cart.getCartItems().isEmpty()) {
            throw new IllegalStateException("Cart is empty");
        }

        Order order = new Order();
        order.setCustomer(customer);

        // Fetch the restaurant from the first CartItem
        Long restaurantId = cart.getCartItems().get(0).getMenuItem().getRestaurantId();
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new EntityNotFoundException("Restaurant not found"));

        order.setRestaurant(restaurant);
        order.setOrderStatus(OrderStatus.PENDING);
        order.setPaymentStatus(PaymentStatus.PAID);
        order.setSpecialInstructions(null); // Optional, can pass from frontend
        order.setDeliveryAddress(deliveryAddress);
        order.setPlacedAt(Timestamp.from(Instant.now()));


        BigDecimal totalAmount = BigDecimal.ZERO;
        int totalCalories = 0;

        List<OrderItem> orderItems = new ArrayList<>();

        Order savedOrder = orderRepository.save(order); // Save early to get order ID

        for (CartItem cartItem : cart.getCartItems()) {
            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(savedOrder);
            orderItem.setMenuItem(cartItem.getMenuItem());
            orderItem.setQuantity(cartItem.getQuantity());

            // USE priceAtCart from CartItem, not MenuItem live price
            orderItem.setPriceAtOrder(cartItem.getPriceAtCart());

            // Calculate subtotal properly
            BigDecimal itemSubtotal = orderItem.getPriceAtOrder()
                    .multiply(BigDecimal.valueOf(orderItem.getQuantity()));

            orderItem.setSubtotal(itemSubtotal);

            totalAmount = totalAmount.add(itemSubtotal);

            if (cartItem.getMenuItem() != null && cartItem.getMenuItem().getCalories() != null) {
                totalCalories += cartItem.getMenuItem().getCalories() * cartItem.getQuantity();
            }

            orderItems.add(orderItem);
        }

        savedOrder.setOrderItems(orderItems);
        savedOrder.setTotalAmount(totalAmount);
        savedOrder.setTotalCalories(totalCalories);

        savedOrder = orderRepository.save(savedOrder);

        // Clear the cart after placing the order
        cartItemRepository.deleteAll(cart.getCartItems());
        cart.getCartItems().clear();
        cart.setTotalAmount(BigDecimal.ZERO);
        cart.setTotalCalories(0);
        cart.setCheckedOut(true);
        cartRepository.save(cart);

        // Force-load entities to avoid ByteBuddy proxy issues
        savedOrder.getCustomer().getUser().getUsername();
        savedOrder.getRestaurant().getName();
        for (OrderItem item : savedOrder.getOrderItems()) {
            item.getMenuItem().getName();
        }

        // Send notification about the new order
        orderStatusNotificationService.sendOrderStatusChangeNotification(
            savedOrder, null, OrderStatus.PENDING, 
            "New order #" + savedOrder.getOrderId() + " has been placed");

        return savedOrder;

    }*/


    @Override
    @Transactional
    public List<Order> getOrdersByCustomer(Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new EntityNotFoundException("Customer not found"));

        return orderRepository.findByCustomerOrderByPlacedAtDesc(customer);
    }

    @Override
    @Transactional
    public List<Order> getOrdersByCustomerId(Long customerId) {
        // This is identical to getOrdersByCustomer but kept for API consistency
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new EntityNotFoundException("Customer not found"));

        return orderRepository.findByCustomerOrderByPlacedAtDesc(customer);
    }

    @Override
    public Order getOrderById(Long orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found"));
    }

    @Override
    @Transactional
    public Order updateOrderStatus(Long orderId, OrderStatus newStatus) {
        // Call the overloaded method with null notes
        return updateOrderStatus(orderId, newStatus, null);
    }

    @Override
    @Transactional
    public Order updateOrderStatus(Long orderId, OrderStatus newStatus, String notes) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found"));

        // Capture old status for notification
        OrderStatus oldStatus = order.getOrderStatus();
        
        order.setOrderStatus(newStatus);
        
        // Set status specific fields
        switch (newStatus) {
            case CONFIRMED:
                order.setAcceptedAt(Timestamp.from(Instant.now()));
                order.setStatusNotes(notes); // Additional information for confirmation
                break;
            case REJECTED:
                order.setRejectionReason(notes); // Store rejection reason
                break;
            case IN_PREPARATION:
                if (notes != null && !notes.isEmpty()) {
                    order.setStatusNotes(notes);
                }
                break;
            case READY_FOR_PICKUP:
                if (notes != null && !notes.isEmpty()) {
                    order.setStatusNotes(notes);
                } else {
                    order.setStatusNotes("Order is ready for pickup");
                }
                break;
            case DELAYED:
                order.setStatusNotes(notes); // Additional notes for status
                break;
            case PICKED_UP:
                order.setPickedUpAt(Timestamp.from(Instant.now()));
                order.setStatusNotes(notes);
                break;
            case DELIVERED:
                order.setDeliveredAt(Timestamp.from(Instant.now()));
                order.setStatusNotes(notes);
                break;
            default:
                // For other statuses, just store the notes if provided
                if (notes != null && !notes.isEmpty()) {
                    order.setStatusNotes(notes);
                }
        }
        
        // Save the order with updated status
        Order savedOrder = orderRepository.save(order);
        
        // Send notification about the status change
        orderStatusNotificationService.sendOrderStatusChangeNotification(savedOrder, oldStatus, newStatus, notes);

        return savedOrder;
    }
    @Override
    public Courier findNearestCourier(Order order) {
        Restaurant restaurant = order.getRestaurant();
        Set<Courier> availableCouriers = courierRepository
                .findByRegisteredRestaurants_IdAndAvailabilityStatus(
                        restaurant.getId(), CourierAvailabilityStatus.AVAILABLE);

        availableCouriers.removeAll(order.getRejectedCouriers());

        if (availableCouriers.isEmpty()) {
            return null;
        }

        Courier nearestCourier = null;
        double nearestDistance = Double.MAX_VALUE;

        for (Courier courier : availableCouriers) {
//            double distance = DistanceUtil.calculateDistance(
//                    restaurant.getLatitude(), restaurant.getLongitude(),
//                    courier.getLatitude(), courier.getLongitude());
            double distance =1;
            if (distance < nearestDistance) {
                nearestCourier = courier;
                nearestDistance = distance;
            }
        }

        return nearestCourier;
    }


    @Override
    @Transactional
    public Order assignCourier(Long orderId, Long courierId) {

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found"));

        Courier courier = courierRepository.findById(courierId)
                .orElseThrow(() -> new EntityNotFoundException("Courier not found"));

        order.setCourier(courier);

        return orderRepository.save(order);

    }
    @Override
    @Transactional
    public Order handleCourierRejection(Long orderId, Long courierId) {
        try {
            Order order = orderRepository.findById(orderId)
                    .orElseThrow(() -> new EntityNotFoundException("Order not found"));
    
            Courier rejectedCourier = courierRepository.findById(courierId)
                    .orElseThrow(() -> new EntityNotFoundException("Courier not found"));
            
            // Make sure courier is added to rejected couriers list
            if (!order.getRejectedCouriers().contains(rejectedCourier)) {
                order.addRejectedCourier(rejectedCourier);
            }
            
            // Make sure courier is removed from the order
            if (order.getCourier() != null && order.getCourier().getId().equals(courierId)) {
                order.setCourier(null);
            }
            
            // Set order status back to READY_FOR_PICKUP
            OrderStatus oldStatus = order.getOrderStatus(); 
            order.setOrderStatus(OrderStatus.READY_FOR_PICKUP);
            
            // Save the order
            Order savedOrder = orderRepository.save(order);
            
            // Send notification about the status change
            String message = "Courier " + rejectedCourier.getUser().getName() + " has rejected this order. Looking for another courier.";
            orderStatusNotificationService.sendOrderStatusChangeNotification(
                savedOrder, oldStatus, OrderStatus.READY_FOR_PICKUP, message);
                
            return savedOrder;
        } catch (Exception e) {
            e.printStackTrace(); // Log the exception
            throw new RuntimeException("Failed to handle courier rejection: " + e.getMessage(), e);
        }
    }


    @Override
    @Transactional
    public Order updateOrderStatusAndAssignCourier(Long orderId, OrderStatus newStatus, Long courierId) {
        // TODO no need anymore, can delete if it is okay

        /*Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found"));

        Courier courier = courierRepository.findById(courierId)
                .orElseThrow(() -> new EntityNotFoundException("Courier not found"));

        order.setCourier(courier);
        order.setOrderStatus(newStatus);

        // Update courier status to ON_DELIVERY if they're assigned
        courier.setAvailabilityStatus(CourierAvailabilityStatus.ON_DELIVERY);

        // Set timestamps based on status
        if (newStatus == OrderStatus.CONFIRMED) {
            order.setAcceptedAt(Timestamp.from(Instant.now()));
        } else if (newStatus == OrderStatus.PICKED_UP) {
            order.setPickedUpAt(Timestamp.from(Instant.now()));
        } else if (newStatus == OrderStatus.DELIVERED) {
            order.setDeliveredAt(Timestamp.from(Instant.now()));
            // Update courier status to available when delivery is completed
            courier.setAvailabilityStatus(CourierAvailabilityStatus.AVAILABLE);
        }

        return orderRepository.save(order);*/
        // TODO
        return null;
    }

    @Override
    public List<Order> getOrdersByRestaurantOwner(Long ownerUserId) {
        try {
            // Get the restaurant owner by user ID
            RestaurantOwner owner = restaurantOwnerService.getOwnerByUserId(ownerUserId);
            // Get the IDs of all restaurants owned by this owner
            List<Long> ownedRestaurantIds = owner.getOwnedRestaurantIds();
            if (ownedRestaurantIds.isEmpty()) {
                return new ArrayList<>();
            }
            // Fetch orders for each restaurant and combine them
            List<Order> ownerOrders = new ArrayList<>();
            for (Long restaurantId : ownedRestaurantIds) {
                List<Order> restaurantOrders = orderRepository.findByRestaurantId(restaurantId);
                ownerOrders.addAll(restaurantOrders);
            }
            // Deduplicate by orderId
            return ownerOrders.stream()
                .collect(Collectors.toMap(Order::getOrderId, o -> o, (o1, o2) -> o1))
                .values().stream().toList();
        } catch (EntityNotFoundException e) {
            // Return empty list if owner not found
            return new ArrayList<>();
        }
    }
    @Override
    public List<Order> getOrdersByCourier(Long courierId) {

        return orderRepository.findByCourierId(courierId);
    }
   @Override
    public List<Order> getOrdersByCourierAndOrderStatus(Long courierId, OrderStatus orderStatus) {

        return orderRepository.findByCourierIdAndOrderStatus(courierId, orderStatus);
    }
    @Override

    public List<Order> getOrdersByCourierAndOrderStatuses(Long courierId, List<OrderStatus> statuses) {
        return orderRepository.findByCourierIdAndOrderStatusIn(courierId, statuses);
    }



}