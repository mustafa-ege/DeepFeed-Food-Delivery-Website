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
        // Validate inputs
        if (deliveryAddress == null || deliveryAddress.trim().isEmpty()) {
            throw new IllegalArgumentException("Delivery address is required");
        }

        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new EntityNotFoundException("Customer not found"));

        Cart cart = cartRepository.findByCustomerWithItems(customer)
                .orElseThrow(() -> new IllegalStateException("No active cart"));

        // Check if cart is empty
        if (cart.getCartItems() == null || cart.getCartItems().isEmpty()) {
            throw new IllegalStateException("Cart is empty");
        }

        // Ensure all menu items exist
        for (CartItem item : cart.getCartItems()) {
            if (item.getMenuItem() == null || item.getMenuItem().getId() == null) {
                throw new EntityNotFoundException("Invalid menu item in cart");
            }
            
            // Verify the menu item exists
            menuItemRepository.findById(item.getMenuItem().getId())
                .orElseThrow(() -> new EntityNotFoundException("Menu item not found with id: " + item.getMenuItem().getId()));
        }

        Order order = new Order();
        order.setCustomer(customer);

        // Get restaurant ID from the first cart item and fetch a fresh restaurant entity
        Long restaurantId = cart.getCartItems().get(0).getMenuItem().getRestaurantId();
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new EntityNotFoundException("Restaurant not found"));

        order.setRestaurant(restaurant);
        order.setOrderStatus(OrderStatus.PENDING);
        order.setPaymentStatus(PaymentStatus.PAID);
        order.setSpecialInstructions(null); // or accept from checkout form
        order.setDeliveryAddress(deliveryAddress);
        order.setPlacedAt(Timestamp.from(Instant.now()));

        BigDecimal total = BigDecimal.ZERO;
        int totalCalories = 0;

        List<OrderItem> orderItems = new ArrayList<>();

        // Save the order first to get an ID
        Order savedOrder = orderRepository.save(order);

        for (CartItem cartItem : cart.getCartItems()) {
            // Fetch a fresh copy of MenuItem to avoid detached entity errors
            MenuItem menuItem = menuItemRepository.findById(cartItem.getMenuItem().getId())
                    .orElseThrow(() -> new EntityNotFoundException("MenuItem not found with id: " + cartItem.getMenuItem().getId()));

            OrderItem orderItem = new OrderItem();
            orderItem.setOrder(savedOrder);
            orderItem.setMenuItem(menuItem); // Use the fresh MenuItem entity
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPriceAtOrder(menuItem.getPrice().doubleValue());

            total = total.add(
                    BigDecimal.valueOf(menuItem.getPrice())
                            .multiply(BigDecimal.valueOf(cartItem.getQuantity()))
            );

            if (menuItem.getCalories() != null) {
                totalCalories += menuItem.getCalories() * cartItem.getQuantity();
            }

            orderItems.add(orderItem);
        }

        savedOrder.setOrderItems(orderItems);
        savedOrder.setTotalAmount(total);
        savedOrder.setTotalCalories(totalCalories);

        // Update the order with items
        savedOrder = orderRepository.save(savedOrder);

        // Clear cart
        cartItemRepository.deleteAll(cart.getCartItems());
        cart.getCartItems().clear();
        cart.setTotalAmount(0.0);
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
}