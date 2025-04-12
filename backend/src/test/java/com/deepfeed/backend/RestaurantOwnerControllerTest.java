package com.deepfeed.backend;

import com.deepfeed.backend.controller.RestaurantOwnerController;
import com.deepfeed.backend.model.RestaurantOwner;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.repository.RestaurantOwnerRepository;
import com.deepfeed.backend.repository.RestaurantRepository;
import com.deepfeed.backend.repository.UserRepository;
import com.deepfeed.backend.service.RestaurantOwnerService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.time.Instant;

import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;
import static org.hamcrest.Matchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
public class RestaurantOwnerControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private RestaurantOwnerService ownerService;

    @Autowired
    private RestaurantOwnerRepository ownerRepository;

    private Long testOwnerId;
    private Long testUserId;
    private Long testRestaurantId;

    @BeforeEach
    void setUp() {
        // Create test user
        User user = new User();
        user.setName("Test Owner");
        user.setUsername("testowner_controller" + System.currentTimeMillis());
        user.setEmail("testowner_controller" + System.currentTimeMillis() + "@example.com");
        user.setPasswordHash("password123");
        user.setRole(UserRole.RESTAURANT_OWNER);
        user.setCreatedAt(Timestamp.from(Instant.now()));
        User savedUser = userRepository.save(user);
        testUserId = savedUser.getId();

        // Create test restaurant
        Restaurant restaurant = new Restaurant();
        restaurant.setName("Test Restaurant");
        restaurant.setAddress("123 Test Street");
        restaurant.setAddressId(1);
        restaurant.setStatus("OPEN");
        restaurant.setUserId(testUserId);
        Restaurant savedRestaurant = restaurantRepository.save(restaurant);
        testRestaurantId = savedRestaurant.getId();

        // Register as restaurant owner
        RestaurantOwner owner = ownerService.registerOwner(testUserId, "555-1234", "Owner Address");
        testOwnerId = owner.getOwnerId();

        // Add restaurant to owner
        ownerService.addRestaurantToOwner(testOwnerId, testRestaurantId);
    }

    @Test
    void getOwnedRestaurants_ShouldReturnRestaurantList() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders.get("/api/restaurant-owners/{ownerId}/restaurants", testOwnerId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ownerId", is(testOwnerId.intValue())))
                .andExpect(jsonPath("$.restaurantIds", hasSize(1)))
                .andExpect(jsonPath("$.restaurantIds[0]", is(testRestaurantId.intValue())));
    }

    @Test
    void removeRestaurantFromOwner_ShouldRemoveRestaurant() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .delete("/api/restaurant-owners/{ownerId}/restaurants/{restaurantId}", testOwnerId, testRestaurantId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ownerId", is(testOwnerId.intValue())))
                .andExpect(jsonPath("$.ownedRestaurantIds", hasSize(0)));
    }

    @Test
    void updateOwner_ShouldUpdateDetails() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/restaurant-owners/{ownerId}", testOwnerId)
                .param("phoneNumber", "555-9876")
                .param("address", "New Address"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ownerId", is(testOwnerId.intValue())))
                .andExpect(jsonPath("$.phoneNumber", is("555-9876")))
                .andExpect(jsonPath("$.address", is("New Address")));
    }

    @Test
    void addRestaurantToOwner_ShouldAddRestaurant() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/restaurant-owners/{ownerId}/restaurants/{restaurantId}", testOwnerId, testRestaurantId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ownerId", is(testOwnerId.intValue())))
                .andExpect(jsonPath("$.ownedRestaurantIds", hasSize(1)))
                .andExpect(jsonPath("$.ownedRestaurantIds[0]", is(testRestaurantId.intValue())));
    }

    @Test
    void registerOwner_ShouldCreateNewOwner() throws Exception {
        // Create a new user for registration
        User newUser = new User();
        newUser.setName("New Owner");
        newUser.setUsername("newowner" + System.currentTimeMillis());
        newUser.setEmail("newowner" + System.currentTimeMillis() + "@example.com");
        newUser.setPasswordHash("newpass123");
        newUser.setRole(UserRole.RESTAURANT_OWNER);
        newUser.setCreatedAt(Timestamp.from(Instant.now()));
        User savedUser = userRepository.save(newUser);

        mockMvc.perform(MockMvcRequestBuilders
                .post("/api/restaurant-owners/register")
                .param("userId", savedUser.getId().toString())
                .param("phoneNumber", "555-4321")
                .param("address", "New Owner Address"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.id", is(savedUser.getId().intValue())))
                .andExpect(jsonPath("$.phoneNumber", is("555-4321")))
                .andExpect(jsonPath("$.address", is("New Owner Address")));
    }

    @Test
    void getOwnerById_WithInvalidId_ShouldReturn404() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders.get("/api/restaurant-owners/9999"))
                .andExpect(status().isNotFound());
    }

    @Test
    void getOwnerById_ShouldReturnOwner() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders.get("/api/restaurant-owners/{ownerId}", testOwnerId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ownerId", is(testOwnerId.intValue())))
                .andExpect(jsonPath("$.user.id", is(testUserId.intValue())));
    }

    @Test
    void getOwnerByUserId_ShouldReturnOwner() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders.get("/api/restaurant-owners/user/{userId}", testUserId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ownerId", is(testOwnerId.intValue())))
                .andExpect(jsonPath("$.user.id", is(testUserId.intValue())));
    }
} 