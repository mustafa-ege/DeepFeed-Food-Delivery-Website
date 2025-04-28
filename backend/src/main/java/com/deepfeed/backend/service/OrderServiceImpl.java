package com.deepfeed.backend.service;
import com.deepfeed.backend.model.*;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.model.enums.PaymentStatus;
import com.deepfeed.backend.repository.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final CustomerRepository customerRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final MenuItemRepository menuItemRepository;
    private final RestaurantRepository restaurantRepository;
    //private final CourierRepository courierRepository;

    @Override
    @Transactional
    public Order placeOrderFromCart(Long customerId, String deliveryAddress) {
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

        return savedOrder;
    }


    @Override
    public List<Order> getOrdersByCustomer(Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new EntityNotFoundException("Customer not found"));

        return orderRepository.findByCustomer(customer);
    }

    @Override
    public Order getOrderById(Long orderId) {
        return orderRepository.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found"));
    }

    @Override
    @Transactional
    public Order updateOrderStatus(Long orderId, OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found"));

        order.setOrderStatus(newStatus);

        // Set timestamps optionally
        if (newStatus == OrderStatus.CONFIRMED) {
            order.setAcceptedAt(Timestamp.from(Instant.now()));
        } else if (newStatus == OrderStatus.PICKED_UP) {
            order.setPickedUpAt(Timestamp.from(Instant.now()));
        } else if (newStatus == OrderStatus.DELIVERED) {
            order.setDeliveredAt(Timestamp.from(Instant.now()));
        }

        return orderRepository.save(order);
    }

    @Override
    @Transactional
    public Order assignCourier(Long orderId, Long courierId) {

        /*Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new EntityNotFoundException("Order not found"));

        Courier courier = courierRepository.findById(courierId)
                .orElseThrow(() -> new EntityNotFoundException("Courier not found"));

        order.setCourier(courier);

        // Update courier status to ON_DELIVERY if they're assigned
        courier.setAvailabilityStatus(CourierAvailabilityStatus.ON_DELIVERY);

        return orderRepository.save(order);*/

        // TODO
        return null;
    }

    @Override
    @Transactional
    public Order updateOrderStatusAndAssignCourier(Long orderId, OrderStatus newStatus, Long courierId) {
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
    public List<Order> getOrdersByRestaurantId(Long restaurantId) {
        // Ensure restaurant exists
        restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new EntityNotFoundException("Restaurant not found with ID: " + restaurantId));
        
        // Call repository method to find orders by restaurant ID
        return orderRepository.findByRestaurantId(restaurantId);
    }
    
    @Override
    @Transactional
    public Order updateOrder(Order order) {
        // Validate that the order exists
        orderRepository.findById(order.getOrderId())
                .orElseThrow(() -> new EntityNotFoundException("Order not found with ID: " + order.getOrderId()));
        
        // Save the updated order
        return orderRepository.save(order);
    }
}