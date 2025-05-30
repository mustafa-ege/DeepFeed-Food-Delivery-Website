package com.deepfeed.backend;

import com.deepfeed.backend.model.*;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.model.enums.PaymentStatus;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.repository.*;
import com.deepfeed.backend.service.CartService;
import com.deepfeed.backend.service.CustomerService;
import com.deepfeed.backend.service.OrderService;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.math.BigDecimal;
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
    @Autowired private CartItemRepository cartItemRepository;
    @Autowired private CustomerRepository customerRepository;
    @Autowired private CartRepository cartRepository;


    private Customer testCustomer;
    private MenuItem item1;
    private MenuItem item2;
    private Restaurant restaurant;

    @BeforeEach
    void setup() {
        // Clear all relevant repositories in the correct order (children before parents)
        orderRepository.deleteAll();
        cartItemRepository.deleteAll();
        cartRepository.deleteAll();
        customerRepository.deleteAll();
        menuItemRepository.deleteAll();
        restaurantRepository.deleteAll();
        userRepository.deleteAll();

        // Now set up fresh test data as needed
        User user = new User();
        user.setUsername("testuser");
        user.setEmail("test@example.com");
        user.setPasswordHash("fakehash");
        user.setCreatedAt(Timestamp.from(Instant.now()));
        user.setRole(UserRole.CUSTOMER);
        user = userRepository.save(user);

        testCustomer = customerService.registerCustomer(user.getId(), "Test Street 123");

        // Create a restaurant - moved from testAddItemsAndCheckout to setup
        restaurant = new Restaurant();
        restaurant.setName("Testaurant");
        restaurant.setStatus("ACTIVE");
        restaurant.setAddress("123 Food St.");
        restaurant.setUserId(1L);
        restaurant = restaurantRepository.save(restaurant);

        // Create two menu items linked to the same restaurant - moved from testAddItemsAndCheckout to setup
        item1 = new MenuItem();
        item1.setName("Burger");
        item1.setPrice(9.99f);
        item1.setCalories(500);
        item1.setIsAvailable(true);
        item1.setRestaurantId(restaurant.getId());
        item1.setUserId(1L);
        item1 = menuItemRepository.save(item1);

        item2 = new MenuItem();
        item2.setName("Fries");
        item2.setPrice(7.99f);
        item2.setCalories(300);
        item2.setIsAvailable(true);
        item2.setRestaurantId(restaurant.getId());
        item2.setUserId(1L);
        item2 = menuItemRepository.save(item2);
    }

    /*@Test
    void testAddItemsAndCheckout() {
        // Use existing customer
        Long customerId = testCustomer.getId();

        // Add items to cart
        cartService.addItemToCart(customerId, item1.getId(), 2, "No onions");
        cartService.addItemToCart(customerId, item2.getId(), 1, null);

        Cart cart = cartService.getOrCreateCart(customerId);
        assertEquals(2, cart.getCartItems().size());
        assertTrue(cart.getTotalAmount().compareTo(BigDecimal.ZERO) > 0);


        // Update quantity
        cartService.updateItemQuantity(customerId, item1.getId(), 3);

        // Re-fetch updated cart with items (to avoid lazy init / stale data)
        Cart updatedCart = cartRepository.findByIdWithItems(cart.getId())
                .orElseThrow(() -> new RuntimeException("Cart not found"));

        // Verify updated quantity
        assertEquals(3, updatedCart.getCartItems().stream()
                .filter(i -> i.getMenuItem().getId().equals(item1.getId()))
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
    }*/

    @Test
    void testRemoveItemAndClearCart() {
        Long customerId = testCustomer.getId();

        // Add items to cart first - without this, we would get a NullPointerException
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
        Long customerId = testCustomer.getId();
        assertThrows(EntityNotFoundException.class, () ->
                cartService.addItemToCart(customerId, 9999L, 1, null));
    }

    /*@Test
    void testCheckoutWithEmptyCartThrows() {
        Long customerId = testCustomer.getId();
        cartService.clearCart(customerId);

        assertThrows(IllegalStateException.class, () ->
                orderService.placeOrderFromCart(customerId, "Nowhere St"));
    }*/

    /*@Test
    void testOrderWithCourier() {
        // Create courier
        User courierUser = new User();
        courierUser.setUsername("courier1");
        courierUser.setPasswordHash("courierpass");
        courierUser.setEmail("courier@example.com");
        courierUser.setName("Courier User");
        courierUser.setCreatedAt(Timestamp.from(Instant.now()));
        courierUser.setRole(UserRole.COURIER);
        courierUser = userRepository.save(courierUser);

        Courier courier = new Courier();
        courier.setVehicleDetails("Motorcycle");
        courier.setAverageRating(4.5);
        courier.setCurrentLocation("Downtown");
        courier = courierRepository.save(courier);

        // Add items to cart and place order
        Long customerId = testCustomer.getId();
        cartService.addItemToCart(customerId, item1.getId(), 1, null);
        Order order = orderService.placeOrderFromCart(customerId, "Test Street 123");

        // Assign courier to order and change status
        order.setCourier(courier);
        order = orderService.updateOrderStatus(order.getOrderId(), OrderStatus.CONFIRMED);

        // Verify courier assigned
        assertNotNull(order.getCourier());
        assertEquals(courier.getId(), order.getCourier().getId());
        assertEquals(OrderStatus.CONFIRMED, order.getOrderStatus());
    }*/
}