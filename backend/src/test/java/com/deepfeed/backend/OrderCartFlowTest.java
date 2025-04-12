package com.deepfeed.backend;

import com.deepfeed.backend.model.*;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.model.enums.PaymentStatus;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.repository.MenuItemRepository;
import com.deepfeed.backend.repository.OrderRepository;
import com.deepfeed.backend.repository.RestaurantRepository;
import com.deepfeed.backend.repository.UserRepository;
import com.deepfeed.backend.service.CartService;
import com.deepfeed.backend.service.CustomerService;
import com.deepfeed.backend.service.OrderService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.sql.Timestamp;
import java.time.Instant;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
public class OrderCartFlowTest {

    @Autowired private CartService cartService;
    @Autowired private OrderService orderService;
    @Autowired private CustomerService customerService;
    @Autowired private UserRepository userRepository;
    @Autowired private MenuItemRepository menuItemRepository;
    @Autowired private OrderRepository orderRepository;
    @Autowired private RestaurantRepository restaurantRepository;


    private Customer testCustomer;
    private MenuItem item1;
    private MenuItem item2;

    @BeforeEach
    void setup() {
        // Create test user
        User user = new User();
        user.setUsername("testuser");
        user.setEmail("test@example.com");
        user.setPasswordHash("fakehash");
        user.setCreatedAt(Timestamp.from(Instant.now()));
        user = userRepository.save(user);


        // Register test customer
        testCustomer = customerService.registerCustomer(user.getId(), "Test Street 123");

        // Create menu items
        item1 = new MenuItem();
        item1.setName("Burger");
        item1.setPrice(10.0);
        item1.setCalories(500);
        item1.setIsAvailable(true);
        item1 = menuItemRepository.save(item1);

        item2 = new MenuItem();
        item2.setName("Fries");
        item2.setPrice(5.0);
        item2.setCalories(300);
        item2.setIsAvailable(true);
        item2 = menuItemRepository.save(item2);
    }

    @Test
    void testAddItemsAndCheckout() {
        // Create a restaurant
        Restaurant restaurant = new Restaurant();
        restaurant.setName("Testaurant");
        restaurant.setStatus("ACTIVE");
        restaurant.setAddress("123 Food St.");
        restaurant.setUserId(1L); // or any valid value
        restaurant.setAddressId(1);
        restaurant = restaurantRepository.save(restaurant);

        // Create two menu items linked to the same restaurant
        MenuItem item1 = new MenuItem();
        item1.setName("Burger");
        item1.setPrice(10.0);
        item1.setCalories(500);
        item1.setIsAvailable(true);
        item1.setRestaurantId(restaurant.getId());
        item1.setUserId(1L);
        item1 = menuItemRepository.save(item1);

        MenuItem item2 = new MenuItem();
        item2.setName("Fries");
        item2.setPrice(5.0);
        item2.setCalories(300);
        item2.setIsAvailable(true);
        item2.setRestaurantId(restaurant.getId());
        item2.setUserId(1L);
        item2 = menuItemRepository.save(item2);

        // Create a user and register as customer
        User user = new User();
        user.setUsername("testuser");
        user.setPasswordHash("pass123");
        user.setEmail("test@example.com");
        user.setName("Test User");
        user.setCreatedAt(new Timestamp(System.currentTimeMillis()));
        user.setRole(UserRole.CUSTOMER);
        user = userRepository.save(user);

        Customer testCustomer = customerService.registerCustomer(user.getId(), "Test Street 123");
        Long customerId = testCustomer.getCustomerId();

        // Add items to cart
        cartService.addItemToCart(customerId, item1.getId(), 2, "No onions");
        cartService.addItemToCart(customerId, item2.getId(), 1, null);

        Cart cart = cartService.getOrCreateCart(customerId);
        assertEquals(2, cart.getCartItems().size());
        assertTrue(cart.getTotalAmount() > 0);

        Long item1Id = item1.getId();
        cart = cartService.updateItemQuantity(customerId, item1Id, 3);
        assertEquals(3, cart.getCartItems().stream()
                .filter(i -> i.getMenuItem().getId().equals(item1Id))
                .findFirst().get().getQuantity());


        // Checkout
        Order order = orderService.placeOrderFromCart(customerId, "Test Street 123");
        assertNotNull(order.getOrderId());
        assertEquals(OrderStatus.PENDING, order.getOrderStatus());
        assertEquals(PaymentStatus.PAID, order.getPaymentStatus());
        assertEquals(2, order.getOrderItems().size());

        // Verify cart is cleared
        Cart clearedCart = cartService.getOrCreateCart(customerId);
        assertEquals(0, clearedCart.getCartItems().size());
        assertTrue(clearedCart.isCheckedOut());
    }

/*
    @Test
    void testRemoveItemAndClearCart() {
        Long customerId = testCustomer.getCustomerId();

        cartService.addItemToCart(customerId, item1.getId(), 1, null);
        cartService.addItemToCart(customerId, item2.getId(), 1, null);

        // Remove one item
        cartService.removeItemFromCart(customerId, item2.getId());
        Cart cart = cartService.getOrCreateCart(customerId);
        assertEquals(1, cart.getCartItems().size());

        // Clear cart
        cartService.clearCart(customerId);
        cart = cartService.getOrCreateCart(customerId);
        assertEquals(0, cart.getCartItems().size());
    }

    @Test
    void testAddInvalidItem() {
        Long customerId = testCustomer.getCustomerId();
        assertThrows(EntityNotFoundException.class, () ->
                cartService.addItemToCart(customerId, 9999L, 1, null));
    }

    @Test
    void testCheckoutWithEmptyCartThrows() {
        Long customerId = testCustomer.getCustomerId();
        cartService.clearCart(customerId);

        assertThrows(IllegalStateException.class, () ->
                orderService.placeOrderFromCart(customerId, "Nowhere St"));
    }*/
}
