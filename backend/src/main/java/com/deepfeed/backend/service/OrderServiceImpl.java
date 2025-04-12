package com.deepfeed.backend.service;
import com.deepfeed.backend.model.*;
import com.deepfeed.backend.model.embeddable.OrderItemId;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.model.enums.PaymentStatus;
import com.deepfeed.backend.repository.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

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

    @Override
    public Order placeOrderFromCart(Long customerId, String deliveryAddress) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new EntityNotFoundException("Customer not found"));

        Cart cart = cartRepository.findByCustomerWithItems(customer)
                .orElseThrow(() -> new IllegalStateException("No active cart"));

        if (cart.getCartItems().isEmpty()) {
            throw new IllegalStateException("Cart is empty");
        }

        Order order = new Order();
        order.setCustomer(customer);
        Long restaurantId = cart.getCartItems().get(0).getMenuItem().getRestaurantId();
        Restaurant restaurant = restaurantRepository.findById(restaurantId).get();
        order.setRestaurant(restaurant);
        order.setOrderStatus(OrderStatus.PENDING);
        order.setPaymentStatus(PaymentStatus.PAID);
        order.setSpecialInstructions(null); // or accept from checkout form
        order.setDeliveryAddress(deliveryAddress); // ✅ From user input at checkout
        order.setPlacedAt(Timestamp.from(Instant.now()));

        // ... rest of logic unchanged


        BigDecimal total = BigDecimal.ZERO;
        int totalCalories = 0;

        List<OrderItem> orderItems = new ArrayList<>();

        for (CartItem cartItem : cart.getCartItems()) {
            OrderItemId itemId = new OrderItemId(); // optional if you switched to composite key
            OrderItem orderItem = new OrderItem();

            orderItem.setId(new OrderItemId()); // if using @EmbeddedId
            orderItem.setOrder(order);
            orderItem.setMenuItem(cartItem.getMenuItem());
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setPriceAtOrder(cartItem.getMenuItem().getPrice().doubleValue());

            total = total.add(
                    BigDecimal.valueOf(cartItem.getMenuItem().getPrice())
                            .multiply(BigDecimal.valueOf(cartItem.getQuantity()))
            );

            totalCalories += cartItem.getMenuItem().getCalories() * cartItem.getQuantity();

            orderItems.add(orderItem);
        }

        order.setOrderItems(orderItems);
        order.setTotalAmount(total);
        order.setTotalCalories(totalCalories);

        // save and return the new order
        Order savedOrder = orderRepository.save(order);

        // clear cart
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

}
