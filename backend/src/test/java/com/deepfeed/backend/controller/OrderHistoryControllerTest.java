package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.*;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.repository.*;
import com.fasterxml.jackson.databind.ObjectMapper;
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
import java.util.ArrayList;
import java.util.UUID;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
public class OrderHistoryControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository userRepository;
    @Autowired private CustomerRepository customerRepository;
    @Autowired private RestaurantRepository restaurantRepository;
    @Autowired private MenuItemRepository menuItemRepository;
    @Autowired private OrderRepository orderRepository;
    @Autowired private OrderItemRepository orderItemRepository;

    private Long customerId;
    private Long restaurantId;
    private Long orderId;
    private Long customerUserId;
    private Long ownerUserId;
    private Long menuItemId;
    private String uniqueId;
    private Order testOrder;
    private Customer testCustomer;
    private Restaurant testRestaurant;

    @BeforeEach
    void setUp() {
        // Clean up previous test data
        cleanup();
        
        // Generate unique identifiers for this test run
        uniqueId = UUID.randomUUID().toString().substring(0, 8);
        long timestamp = System.currentTimeMillis();

        // Create customer
        User customerUser = new User();
        customerUser.setUsername("customer_" + uniqueId);
        customerUser.setPasswordHash("pass123");
        customerUser.setEmail("customer_" + uniqueId + "@example.com");
        customerUser.setName("Test Customer " + timestamp);
        customerUser.setRole(UserRole.CUSTOMER);
        customerUser.setCreatedAt(Timestamp.from(Instant.now()));
        customerUser = userRepository.save(customerUser);
        customerUserId = customerUser.getId();

        testCustomer = new Customer();
        testCustomer.setUser(customerUser);
        testCustomer.setAddress("123 Test St " + uniqueId);
        testCustomer = customerRepository.save(testCustomer);
        customerId = testCustomer.getId();

        // Create restaurant owner
        User ownerUser = new User();
        ownerUser.setUsername("owner_" + uniqueId);
        ownerUser.setPasswordHash("pass123");
        ownerUser.setEmail("owner_" + uniqueId + "@example.com");
        ownerUser.setName("Test Owner " + timestamp);
        ownerUser.setRole(UserRole.RESTAURANT_OWNER);
        ownerUser.setCreatedAt(Timestamp.from(Instant.now()));
        ownerUser = userRepository.save(ownerUser);
        ownerUserId = ownerUser.getId();

        // Create restaurant
        testRestaurant = new Restaurant();
        testRestaurant.setName("Test Restaurant " + uniqueId);
        testRestaurant.setStatus("ACTIVE");
        testRestaurant.setAddress("456 Restaurant Ave " + uniqueId);
        testRestaurant.setUserId(ownerUser.getId());
        testRestaurant = restaurantRepository.save(testRestaurant);
        restaurantId = testRestaurant.getId();

        // Create menu item
        MenuItem menuItem = new MenuItem();
        menuItem.setName("Test Item " + uniqueId);
        menuItem.setDescription("Description for test item");
        menuItem.setPrice(10.99f);
        menuItem.setCalories(500);
        menuItem.setRestaurantId(testRestaurant.getId());
        menuItem.setUserId(ownerUser.getId());
        menuItem.setIsAvailable(true);
        menuItem.setIsPopular(false);
        menuItem = menuItemRepository.save(menuItem);
        menuItemId = menuItem.getId();

        // Create completed order for order history
        testOrder = new Order();
        testOrder.setCustomer(testCustomer);
        testOrder.setRestaurant(testRestaurant);
        testOrder.setOrderStatus(OrderStatus.DELIVERED);
        testOrder.setDeliveryAddress("123 Test St " + uniqueId);
        testOrder.setTotalAmount(BigDecimal.valueOf(10.99));
        testOrder.setTotalCalories(500);
        testOrder.setPlacedAt(Timestamp.from(Instant.now()));
        testOrder = orderRepository.save(testOrder);
        orderId = testOrder.getOrderId();

        // Create order item
        OrderItem orderItem = new OrderItem();
        orderItem.setOrder(testOrder);
        orderItem.setMenuItem(menuItem);
        orderItem.setQuantity(1);
        orderItem.setSubtotal(BigDecimal.valueOf(10.99));
        orderItem.setCalories(500);
        orderItemRepository.save(orderItem);
    }

    @AfterEach
    void cleanup() {
        try {
            // Delete in proper order to avoid constraint violations
            orderItemRepository.deleteAll();
            orderRepository.deleteAll();
            menuItemRepository.deleteAll();
            restaurantRepository.deleteAll();
            customerRepository.deleteAll();
            userRepository.deleteAll();
            
            // Reset instance variables
            customerId = null;
            restaurantId = null;
            orderId = null;
            customerUserId = null;
            ownerUserId = null;
            menuItemId = null;
            testOrder = null;
            testCustomer = null;
            testRestaurant = null;
        } catch (Exception e) {
            System.err.println("Warning: Cleanup failed with exception: " + e.getMessage());
            e.printStackTrace();
        }
    }

    @Test
    void testGetCustomerOrderHistory() throws Exception {
        mockMvc.perform(get("/api/orders/history/customer/{customerId}", customerId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].orderId").value(orderId.intValue()));
    }

    @Test
    void testGetRestaurantOrderHistory() throws Exception {
        mockMvc.perform(get("/api/orders/history/restaurant/{restaurantId}", restaurantId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].orderId").value(orderId.intValue()));
    }
} 