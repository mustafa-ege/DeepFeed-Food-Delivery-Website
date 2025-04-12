package com.deepfeed.backend.controller;
import com.deepfeed.backend.model.Customer;
import com.deepfeed.backend.model.MenuItem;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.repository.MenuItemRepository;
import com.deepfeed.backend.repository.RestaurantRepository;
import com.deepfeed.backend.repository.UserRepository;
import com.deepfeed.backend.service.CustomerService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;

import java.sql.Timestamp;
import java.time.Instant;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class OrderCartControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private UserRepository userRepository;
    @Autowired private RestaurantRepository restaurantRepository;
    @Autowired private MenuItemRepository menuItemRepository;
    @Autowired private CustomerService customerService;


    private Long customerId;
    private Long menuItemId;
    private Long userId;

    @BeforeEach
    void setup() {
        userRepository.deleteAll();
        restaurantRepository.deleteAll();
        menuItemRepository.deleteAll();

        User user = new User();
        user.setUsername("restuser");
        user.setPasswordHash("pass123");
        user.setEmail("restuser@example.com");
        user.setName("Customer REST");
        user.setCreatedAt(Timestamp.from(Instant.now()));

        user.setRole(UserRole.CUSTOMER);
        user = userRepository.save(user);
        Customer testCustomer = customerService.registerCustomer(user.getId(), "Test Street 123");
        customerId = testCustomer.getId(); // Assume 1:1 user -> customer mapping

        Restaurant restaurant = new Restaurant();
        restaurant.setName("Controller Kitchen");
        restaurant.setStatus("ACTIVE");
        restaurant.setAddress("123 Rest St.");
        restaurant.setAddressId(1);
        restaurant.setUserId(user.getId());
        restaurant = restaurantRepository.save(restaurant);

        MenuItem item = new MenuItem();
        item.setName("Taco");
        item.setPrice(8F);
        item.setCalories(450);
        item.setRestaurantId(restaurant.getId());
        item.setUserId(user.getId());
        item.setIsAvailable(true);
        menuItemId = menuItemRepository.save(item).getId();
    }

    @Test
    void testAddItemToCart() throws Exception {
        mockMvc.perform(post("/api/cart/add")
                        .param("customerId", customerId.toString())
                        .param("menuItemId", menuItemId.toString())
                        .param("quantity", "2")
                        .param("specialInstructions", "No lettuce"))
                .andExpect(status().isOk());
    }

    @Test
    void testUpdateCartItemQuantity() throws Exception {
        mockMvc.perform(post("/api/cart/add")
                        .param("customerId", customerId.toString())
                        .param("menuItemId", menuItemId.toString())
                        .param("quantity", "1"))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/cart/update")
                        .param("customerId", customerId.toString())
                        .param("menuItemId", menuItemId.toString())
                        .param("quantity", "5"))
                .andExpect(status().isOk());
    }

    @Test
    void testPlaceOrderFromCart() throws Exception {
        mockMvc.perform(post("/api/cart/add")
                        .param("customerId", customerId.toString())
                        .param("menuItemId", menuItemId.toString())
                        .param("quantity", "2"))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/cart/checkout")
                        .param("customerId", customerId.toString())
                        .param("deliveryAddress", "456 Delivery Lane"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderId").exists());
    }

    @Test
    void testRemoveItemFromCart() throws Exception {
        mockMvc.perform(post("/api/cart/add")
                        .param("customerId", customerId.toString())
                        .param("menuItemId", menuItemId.toString())
                        .param("quantity", "1"))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/cart/remove")
                        .param("customerId", customerId.toString())
                        .param("menuItemId", menuItemId.toString()))
                .andExpect(status().isOk());
    }

    // You cannot place an order with an empty cart!!!
    @Test
    void testCheckoutWithEmptyCart() throws Exception {
        mockMvc.perform(post("/api/cart/checkout")
                        .param("customerId", customerId.toString())
                        .param("deliveryAddress", "Nowhere St"))
                .andExpect(status().is4xxClientError());
    }

    // You cannot place an order with an address!!!
    @Test
    void testCheckoutWithoutAddress() throws Exception {
        mockMvc.perform(post("/api/cart/checkout")
                        .param("customerId", customerId.toString()))
                .andExpect(status().isBadRequest());
    }


    @Test
    void testViewCart() throws Exception {
        mockMvc.perform(get("/api/cart/{customerId}", customerId))
                .andExpect(status().isOk());
    }

}
