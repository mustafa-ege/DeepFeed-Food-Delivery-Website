package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.*;
import com.deepfeed.backend.model.dto.CourierAvailabilityStatusDTO;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.repository.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.transaction.Transactional;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.math.BigInteger;
import java.sql.Timestamp;
import java.time.Instant;
import java.util.UUID;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
public class CourierUserControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private CustomerRepository customerRepository;
    @Autowired private CourierRepository courierRepository;
    @Autowired private RestaurantRepository restaurantRepository;
    @Autowired private MenuItemRepository menuItemRepository;
    @Autowired private OrderRepository orderRepository;
    @Autowired private OrderItemRepository orderItemRepository;

    private Long courierId;
    private Long customerId;
    private Long orderId;
    private Long restaurantId;
    private Long menuItemId;
    private String uniqueId;
    private Long courierUserId;
    private Long customerUserId;
    private Long ownerUserId;
    private Order testOrder;

    @BeforeEach
    void setUp() {
        // Generate unique identifiers for this test run
        uniqueId = UUID.randomUUID().toString().substring(0, 8);
        long timestamp = System.currentTimeMillis();
        
        // Clear any existing test data
        cleanup();

        // Create courier
        User courierUser = new User();
        courierUser.setUsername("courier_" + uniqueId);
        courierUser.setPasswordHash("pass123");
        courierUser.setEmail("courier_" + uniqueId + "@example.com");
        courierUser.setName("Test Courier " + timestamp);
        courierUser.setRole(UserRole.COURIER);
        courierUser.setCreatedAt(Timestamp.from(Instant.now()));
        courierUser = userRepository.save(courierUser);
        courierUserId = courierUser.getId();

        Courier courier = new Courier();
        courier.setUser(courierUser);
        courier.setPhoneNumber("555-123-" + uniqueId.substring(0, 4));
        courier.setVehicleDetails("Car " + uniqueId);
        courier.setAvailabilityStatus(CourierAvailabilityStatus.AVAILABLE);
//        courier.setIsAvailable(true); // Make sure this is set to true
        courier.setAverageRating(4.5f);
        courier = courierRepository.save(courier);
        courierId = courier.getId();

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

        Customer customer = new Customer();
        customer.setUser(customerUser);
        customer.setAddress("123 Test St " + uniqueId);
        customer = customerRepository.save(customer);
        customerId = customer.getId();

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
        Restaurant restaurant = new Restaurant();
        restaurant.setName("Test Restaurant " + uniqueId);
        restaurant.setStatus("ACTIVE");
        restaurant.setAddress("456 Restaurant Ave " + uniqueId);
        restaurant.setUserId(ownerUser.getId());
        restaurant = restaurantRepository.save(restaurant);
        restaurantId = restaurant.getId();

        // Create menu item
        MenuItem menuItem = new MenuItem();
        menuItem.setName("Test Item " + uniqueId);
        menuItem.setDescription("Description for test item");
        menuItem.setPrice(10.99f);
        menuItem.setCalories(500);
        menuItem.setRestaurantId(restaurant.getId());
        menuItem.setUserId(ownerUser.getId());
        menuItem.setIsAvailable(true);
        menuItem.setIsPopular(false);
        menuItem = menuItemRepository.save(menuItem);
        menuItemId = menuItem.getId();

        // Create order
        Order order = new Order();
        order.setCustomer(customer);
        order.setRestaurant(restaurant);
        order.setOrderStatus(OrderStatus.CONFIRMED); // Start with CONFIRMED status
        order.setDeliveryAddress("123 Test St " + uniqueId);
        order.setTotalAmount(BigDecimal.valueOf(10.99));
        order.setTotalCalories(500);
        order.setPlacedAt(Timestamp.from(Instant.now()));
        testOrder = orderRepository.save(order);
        orderId = testOrder.getOrderId();

        // Create order item
        OrderItem orderItem = new OrderItem();
        orderItem.setOrder(testOrder);
        orderItem.setMenuItem(menuItem);
        orderItem.setQuantity(1);
        orderItem.setSubtotal(BigDecimal.valueOf( 10.99));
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
            courierRepository.deleteAll();
            customerRepository.deleteAll();
            userRepository.deleteAll();
            
            // Reset instance variables
            courierId = null;
            customerId = null;
            orderId = null;
            restaurantId = null;
            menuItemId = null;
            courierUserId = null;
            customerUserId = null;
            ownerUserId = null;
            testOrder = null;
        } catch (Exception e) {
            System.err.println("Warning: Cleanup failed with exception: " + e.getMessage());
            e.printStackTrace();
        }
    }

    @Test
    void testGetAvailableOrders() throws Exception {
        // Set order to READY_FOR_PICKUP
        testOrder.setOrderStatus(OrderStatus.READY_FOR_PICKUP);
        orderRepository.save(testOrder);
        
        // Ensure courier is available
        CourierAvailabilityStatusDTO statusDTO = new CourierAvailabilityStatusDTO();
        statusDTO.setAvailabilityStatus(CourierAvailabilityStatus.AVAILABLE);
        
        mockMvc.perform(put("/api/courier/{courierId}/availability", courierId)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(statusDTO)))
                .andExpect(status().isOk());

        // Now get available orders
        mockMvc.perform(get("/api/courier/{courierId}/orders/available", courierId))
                .andExpect(status().isOk());
    }

    @Test
    void testAcceptOrder() throws Exception {
        // Set order to READY_FOR_PICKUP
        testOrder.setOrderStatus(OrderStatus.READY_FOR_PICKUP);
        orderRepository.save(testOrder);

        // Ensure courier is available
        Courier courier = courierRepository.findById(courierId).orElseThrow();
        courier.setAvailabilityStatus(CourierAvailabilityStatus.AVAILABLE);
//        courier.setIsAvailable(true);
        courierRepository.save(courier);

        // Print debug info about the courier and order
        System.out.println("Testing courier acceptance with:");
        System.out.println("Courier ID: " + courierId);
        System.out.println("Order ID: " + orderId);
        System.out.println("Order Status: " + testOrder.getOrderStatus());

        // Accept the order and debug the response
        MvcResult result = mockMvc.perform(put("/api/courier/{courierId}/orders/{orderId}/accept", courierId, orderId))
                .andExpect(status().isOk())
                .andReturn();
        
        System.out.println("Response: " + result.getResponse().getContentAsString());
    }

    @Test
    void testCompleteOrder() throws Exception {
        // Set order to READY_FOR_PICKUP
        testOrder.setOrderStatus(OrderStatus.READY_FOR_PICKUP);
        orderRepository.save(testOrder);

        // Ensure courier is available
        Courier courier = courierRepository.findById(courierId).orElseThrow();
        courier.setAvailabilityStatus(CourierAvailabilityStatus.AVAILABLE);
//        courier.setIsAvailable(true);
        courierRepository.save(courier);

        // First accept the order
        MvcResult acceptResult = mockMvc.perform(put("/api/courier/{courierId}/orders/{orderId}/accept", courierId, orderId))
                .andExpect(status().isOk())
                .andReturn();
                
        System.out.println("Accept Response: " + acceptResult.getResponse().getContentAsString());

        // Update the order status to ASSIGNED_TO_COURIER
        testOrder = orderRepository.findById(orderId).orElseThrow();
        testOrder.setOrderStatus(OrderStatus.ASSIGNED_TO_COURIER);
        testOrder.setCourier(courier);
        orderRepository.save(testOrder);
        
        // Update to PICKED_UP
        testOrder.setOrderStatus(OrderStatus.PICKED_UP);
        orderRepository.save(testOrder);

        // Then update the status to delivered
        MvcResult deliveredResult = mockMvc.perform(put("/api/courier/{courierId}/orders/{orderId}/status", courierId, orderId)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"orderStatus\":\"DELIVERED\"}"))
                .andExpect(status().isOk())
                .andReturn();
                
        System.out.println("Delivered Response: " + deliveredResult.getResponse().getContentAsString());
    }

    @Test
    void testGetActiveCourierOrders() throws Exception {
        // Set order to READY_FOR_PICKUP
        testOrder.setOrderStatus(OrderStatus.READY_FOR_PICKUP);
        orderRepository.save(testOrder);

        // Ensure courier is available
        Courier courier = courierRepository.findById(courierId).orElseThrow();
        courier.setAvailabilityStatus(CourierAvailabilityStatus.AVAILABLE);
//        courier.setIsAvailable(true);
        courierRepository.save(courier);

        // First accept an order
        mockMvc.perform(put("/api/courier/{courierId}/orders/{orderId}/accept", courierId, orderId))
                .andExpect(status().isOk());

        // Update the order status to ASSIGNED_TO_COURIER
        testOrder = orderRepository.findById(orderId).orElseThrow();
        testOrder.setOrderStatus(OrderStatus.ASSIGNED_TO_COURIER);
        testOrder.setCourier(courier);
        orderRepository.save(testOrder);

        // Then get active orders
        mockMvc.perform(get("/api/courier/{courierId}/orders/current", courierId))
                .andExpect(status().isOk());
    }
} 