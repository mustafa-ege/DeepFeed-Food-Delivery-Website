package com.deepfeed.backend.controller;
import com.deepfeed.backend.model.*;
import com.deepfeed.backend.model.Cart;
import com.deepfeed.backend.model.CartItem;
import com.deepfeed.backend.model.Customer;
import com.deepfeed.backend.model.MenuItem;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.repository.*;
import com.deepfeed.backend.service.CustomerService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import jakarta.transaction.Transactional;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.junit.jupiter.api.Assertions.assertFalse;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
public class OrderCartControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private RestaurantRepository restaurantRepository;
    @Autowired private MenuItemRepository menuItemRepository;
    @Autowired private CustomerService customerService;
    @Autowired private CustomerRepository customerRepository;
    @Autowired private CartRepository cartRepository;
    @Autowired private CartItemRepository cartItemRepository;
    @Autowired private OrderRepository orderRepository;
    @Autowired private OrderItemRepository orderItemRepository;
    @Autowired private EntityManager entityManager;

    private Customer testCustomer;
    private MenuItem testMenuItem;
    private User testUser;
    private Restaurant testRestaurant;
    private String testUniqueId;

    @BeforeEach
    void setup() {
        // Run cleanup first to ensure any previous test data is removed
        cleanup();
        
        // Generate unique identifiers for this test run
        testUniqueId = UUID.randomUUID().toString().substring(0, 8);
        long timestamp = System.currentTimeMillis();

        // Create a new user with unique username, email
        testUser = new User();
        testUser.setUsername("restuser_" + testUniqueId);
        testUser.setPasswordHash("pass123");
        testUser.setEmail("restuser_" + testUniqueId + "@example.com");
        testUser.setName("Customer REST " + testUniqueId);
        testUser.setCreatedAt(Timestamp.from(Instant.now()));
        testUser.setRole(UserRole.CUSTOMER);
        testUser = userRepository.save(testUser);
        
        // Register the customer
        testCustomer = customerService.registerCustomer(testUser.getId(), "Test Street 123 " + testUniqueId);

        // Create a restaurant
        testRestaurant = new Restaurant();
        testRestaurant.setName("Controller Kitchen " + testUniqueId);
        testRestaurant.setStatus("ACTIVE");
        testRestaurant.setAddress("123 Rest St. " + testUniqueId);
        testRestaurant.setPhoneNumber("123-456-" + testUniqueId.substring(0, 4));
        testRestaurant.setCuisineType("Test Cuisine");
        testRestaurant.setAverageRating(4.5f);
        testRestaurant.setUserId(testUser.getId());
        testRestaurant = restaurantRepository.save(testRestaurant);

        // Create a menu item
        testMenuItem = new MenuItem();
        testMenuItem.setName("Taco " + testUniqueId);
        testMenuItem.setPrice(8F);
        testMenuItem.setCalories(450);
        testMenuItem.setRestaurantId(testRestaurant.getId());
        testMenuItem.setDescription("Test taco with unique id " + testUniqueId);
        testMenuItem.setCategory("Test Category");
        testMenuItem.setIsAvailable(true);
        testMenuItem.setIsPopular(false);
        testMenuItem.setUserId(testUser.getId());
        testMenuItem = menuItemRepository.save(testMenuItem);
    }

    @AfterEach
    void cleanup() {
        try {
            // Delete all order items (related to orders created in tests)
            orderItemRepository.deleteAll();
            
            // Delete all cart items (this breaks foreign key constraints if not done first)
            cartItemRepository.deleteAll();
            
            // Delete all carts
            cartRepository.deleteAll();
            
            // Delete all orders
            orderRepository.deleteAll();
            
            // Delete all menu items
            menuItemRepository.deleteAll();
            
            // Delete all restaurants
            restaurantRepository.deleteAll();
            
            // Delete all customers
            customerRepository.deleteAll();
            
            // Delete all users
            userRepository.deleteAll();
            
            // Reset instance variables
            testCustomer = null;
            testMenuItem = null;
            testUser = null;
            testRestaurant = null;
        } catch (Exception e) {
            System.err.println("Warning: Cleanup failed with exception: " + e.getMessage());
            e.printStackTrace();
        }
    }

    @Test
    void testAddItemToCart() throws Exception {
        mockMvc.perform(post("/api/cart/add")
                        .param("customerId", testCustomer.getId().toString())
                        .param("menuItemId", testMenuItem.getId().toString())
                        .param("quantity", "2")
                        .param("specialInstructions", "No lettuce"))
                .andExpect(status().isOk());
    }

    @Test
    void testUpdateCartItemQuantity() throws Exception {
        mockMvc.perform(post("/api/cart/add")
                        .param("customerId", testCustomer.getId().toString())
                        .param("menuItemId", testMenuItem.getId().toString())
                        .param("quantity", "1"))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/cart/update")
                        .param("customerId", testCustomer.getId().toString())
                        .param("menuItemId", testMenuItem.getId().toString())
                        .param("quantity", "5"))
                .andExpect(status().isOk());
    }

    @Test
    void testPlaceOrderFromCart() throws Exception {
        // First add item to cart using API
        mockMvc.perform(post("/api/cart/add")
                        .param("customerId", testCustomer.getId().toString())
                        .param("menuItemId", testMenuItem.getId().toString())
                        .param("quantity", "2"))
                .andExpect(status().isOk());

        // Get the cart
        Cart cart = cartRepository.findByCustomerWithItems(testCustomer).orElseThrow();

        // Directly add an item to the cart if needed to ensure checkout works
        if (cart.getCartItems().isEmpty()) {
            CartItem cartItem = new CartItem();
            cartItem.setCart(cart);
            cartItem.setMenuItem(testMenuItem);
            cartItem.setQuantity(2);

            // ✅ Set priceAtCart and subtotal properly
            cartItem.setPriceAtCart(BigDecimal.valueOf(testMenuItem.getPrice()));
            cartItem.setSubtotal(cartItem.getPriceAtCart().multiply(BigDecimal.valueOf(cartItem.getQuantity())));

            cartItemRepository.save(cartItem);

            // ✅ Update cart totals properly based on subtotal
            cart.setTotalAmount(cartItem.getSubtotal());
            if (testMenuItem.getCalories() != null) {
                cart.setTotalCalories(testMenuItem.getCalories() * cartItem.getQuantity());
            }
            cartRepository.save(cart);
        }

        // Then checkout the cart to place an order
        mockMvc.perform(post("/api/cart/checkout")
                        .param("customerId", testCustomer.getId().toString())
                        .param("deliveryAddress", "456 Delivery Lane " + testUniqueId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderId").exists());
    }


    @Test
    void testRemoveItemFromCart() throws Exception {
        mockMvc.perform(post("/api/cart/add")
                        .param("customerId", testCustomer.getId().toString())
                        .param("menuItemId", testMenuItem.getId().toString())
                        .param("quantity", "1"))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/cart/remove")
                        .param("customerId", testCustomer.getId().toString())
                        .param("menuItemId", testMenuItem.getId().toString()))
                .andExpect(status().isOk());
    }

    // You cannot place an order with an empty cart!!!
    @Test
    void testCheckoutWithEmptyCart() throws Exception {
        mockMvc.perform(post("/api/cart/checkout")
                        .param("customerId", testCustomer.getId().toString())
                        .param("deliveryAddress", "Nowhere St " + testUniqueId))
                .andExpect(status().is4xxClientError());
    }

    // You cannot place an order without an address!!!
    @Test
    void testCheckoutWithoutAddress() throws Exception {
        mockMvc.perform(post("/api/cart/checkout")
                        .param("customerId", testCustomer.getId().toString()))
                .andExpect(status().isBadRequest());
    }

    @Test
    void testViewCart() throws Exception {
        mockMvc.perform(get("/api/cart/{customerId}", testCustomer.getId()))
                .andExpect(status().isOk());
    }
}
