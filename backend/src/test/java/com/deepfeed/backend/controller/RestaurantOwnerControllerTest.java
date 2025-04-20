package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.model.RestaurantOwner;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.repository.RestaurantOwnerRepository;
import com.deepfeed.backend.repository.RestaurantRepository;
import com.deepfeed.backend.repository.UserRepository;
import com.deepfeed.backend.service.RestaurantOwnerService;
import jakarta.transaction.Transactional;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.ArrayList;
import java.util.UUID;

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

    private User testUser;
    private RestaurantOwner testOwner;
    private String testUniqueId;
    private Restaurant testRestaurant1;
    private Restaurant testRestaurant2;

    @BeforeEach
    void setup() {
        // Clean up previous test data first
        cleanup();
        
        // Generate unique ID for this test run
        testUniqueId = UUID.randomUUID().toString().substring(0, 8);
        
        // Create user for owner
        testUser = new User();
        testUser.setName("Test Owner " + testUniqueId);
        testUser.setUsername("testowner_" + testUniqueId);
        testUser.setEmail("testowner_" + testUniqueId + "@example.com");
        testUser.setPasswordHash("password123");
        testUser.setRole(UserRole.RESTAURANT_OWNER);
        testUser.setCreatedAt(Timestamp.from(Instant.now()));
        testUser = userRepository.save(testUser);

        // Create restaurant owner
        testOwner = new RestaurantOwner();
        testOwner.setUser(testUser);
        testOwner.setAddress("123 Test Street " + testUniqueId);
        testOwner.setPhoneNumber("123-456-" + testUniqueId.substring(0, 4));
        testOwner.setOwnedRestaurantIds(new ArrayList<>());
        testOwner = ownerRepository.save(testOwner);

        // Create test restaurants
        testRestaurant1 = new Restaurant();
        testRestaurant1.setName("Test Restaurant 1 " + testUniqueId);
        testRestaurant1.setAddress("456 Restaurant St " + testUniqueId);
        testRestaurant1.setPhoneNumber("789-123-" + testUniqueId.substring(0, 4));
        testRestaurant1.setCuisineType("Italian");
        testRestaurant1.setAverageRating(4.5f);
        testRestaurant1.setStatus("ACTIVE");
        testRestaurant1.setUserId(testUser.getId());
        testRestaurant1 = restaurantRepository.save(testRestaurant1);

        testRestaurant2 = new Restaurant();
        testRestaurant2.setName("Test Restaurant 2 " + testUniqueId);
        testRestaurant2.setAddress("789 Food Ave " + testUniqueId);
        testRestaurant2.setPhoneNumber("456-789-" + testUniqueId.substring(0, 4));
        testRestaurant2.setCuisineType("Mexican");
        testRestaurant2.setAverageRating(4.0f);
        testRestaurant2.setStatus("ACTIVE");
        testRestaurant2.setUserId(testUser.getId());
        testRestaurant2 = restaurantRepository.save(testRestaurant2);
        
        // Add restaurants to owner
        testOwner.getOwnedRestaurantIds().add(testRestaurant1.getId());
        testOwner.getOwnedRestaurantIds().add(testRestaurant2.getId());
        testOwner = ownerRepository.save(testOwner);
    }

    @AfterEach
    void cleanup() {
        try {
            // Clear all restaurant owners and their owned restaurant IDs
            ownerRepository.findAll().forEach(owner -> {
                if (owner.getOwnedRestaurantIds() != null) {
                    owner.setOwnedRestaurantIds(new ArrayList<>());
                    ownerRepository.save(owner);
                }
            });
            
            // Delete in proper order to avoid constraint violations
            ownerRepository.deleteAll();
            restaurantRepository.deleteAll();
            userRepository.deleteAll();
            
            // Reset instance variables
            testUser = null;
            testOwner = null;
            testRestaurant1 = null;
            testRestaurant2 = null;
        } catch (Exception e) {
            System.err.println("Warning: Cleanup failed with exception: " + e.getMessage());
            e.printStackTrace();
        }
    }

    @Test
    void getOwnedRestaurants_ShouldReturnRestaurantList() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders.get("/api/restaurant-owners/{ownerId}/restaurants", testOwner.getOwnerId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ownerId", is(testOwner.getOwnerId().intValue())))
                .andExpect(jsonPath("$.restaurantIds", hasSize(2)))
                .andExpect(jsonPath("$.restaurantIds[0]", is(testRestaurant1.getId().intValue())))
                .andExpect(jsonPath("$.restaurantIds[1]", is(testRestaurant2.getId().intValue())));
    }

    @Test
    void removeRestaurantFromOwner_ShouldRemoveRestaurant() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders
                .delete("/api/restaurant-owners/{ownerId}/restaurants/{restaurantId}", testOwner.getOwnerId(), testRestaurant1.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ownerId", is(testOwner.getOwnerId().intValue())))
                .andExpect(jsonPath("$.ownedRestaurantIds", hasSize(1)));
    }

    @Test
    void updateOwnerDetails_ShouldUpdateDetails() throws Exception {
        String newPhone = "999-" + testUniqueId;
        String newAddress = "New Address " + System.currentTimeMillis();
        
        mockMvc.perform(MockMvcRequestBuilders
                .put("/api/restaurant-owners/{ownerId}", testOwner.getOwnerId())
                .param("phoneNumber", newPhone)
                .param("address", newAddress))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ownerId", is(testOwner.getOwnerId().intValue())))
                .andExpect(jsonPath("$.phoneNumber", is(newPhone)))
                .andExpect(jsonPath("$.address", is(newAddress)));
    }

    @Test
    void addRestaurantToOwner_ShouldAddRestaurant() throws Exception {
        // Create a new restaurant to add
        Restaurant newRestaurant = new Restaurant();
        newRestaurant.setName("New Test Restaurant " + testUniqueId);
        newRestaurant.setAddress("555 New St " + testUniqueId);
        newRestaurant.setPhoneNumber("111-222-" + testUniqueId.substring(0, 4));
        newRestaurant.setCuisineType("Thai");
        newRestaurant.setAverageRating(4.7f);
        newRestaurant.setStatus("ACTIVE");
        newRestaurant.setUserId(testUser.getId());
        Restaurant savedRestaurant = restaurantRepository.save(newRestaurant);
        
        try {
            mockMvc.perform(MockMvcRequestBuilders
                    .post("/api/restaurant-owners/{ownerId}/restaurants/{restaurantId}", testOwner.getOwnerId(), savedRestaurant.getId()))
                    .andExpect(status().isOk())
                    .andExpect(jsonPath("$.ownerId", is(testOwner.getOwnerId().intValue())))
                    .andExpect(jsonPath("$.ownedRestaurantIds", hasSize(3)))
                    .andExpect(jsonPath("$.ownedRestaurantIds", hasItem(savedRestaurant.getId().intValue())));
        } finally {
            // Ensure test data cleanup happens even if test fails
            testOwner.getOwnedRestaurantIds().remove(savedRestaurant.getId());
            ownerRepository.save(testOwner);
            restaurantRepository.deleteById(savedRestaurant.getId());
        }
    }

    @Test
    void registerOwner_ShouldCreateNewOwner() throws Exception {
        // Create a new user for registration with unique values
        String newUniqueId = UUID.randomUUID().toString().substring(0, 8);
        long timestamp = System.currentTimeMillis();
        
        User newUser = new User();
        newUser.setName("New Owner " + newUniqueId);
        newUser.setUsername("newowner_" + newUniqueId);
        newUser.setEmail("newowner_" + newUniqueId + "@example.com");
        newUser.setPasswordHash("newpass123");
        newUser.setRole(UserRole.RESTAURANT_OWNER);
        newUser.setCreatedAt(Timestamp.from(Instant.now()));
        User savedUser = userRepository.save(newUser);
        Long newUserId = savedUser.getId();

        String newPhone = "555-" + newUniqueId;
        String newAddress = "New Owner Address " + timestamp;
        
        try {
            mockMvc.perform(MockMvcRequestBuilders
                    .post("/api/restaurant-owners/register")
                    .param("userId", savedUser.getId().toString())
                    .param("phoneNumber", newPhone)
                    .param("address", newAddress))
                    .andExpect(status().isCreated())
                    .andExpect(jsonPath("$.user.id", is(savedUser.getId().intValue())))
                    .andExpect(jsonPath("$.phoneNumber", is(newPhone)))
                    .andExpect(jsonPath("$.address", is(newAddress)));
        } finally {
            // Clean up the newly created owner and user
            ownerRepository.findByUserId(newUserId).ifPresent(owner -> {
                if (owner.getOwnedRestaurantIds() != null) {
                    owner.setOwnedRestaurantIds(new ArrayList<>());
                    ownerRepository.save(owner);
                }
                ownerRepository.delete(owner);
            });
            userRepository.deleteById(newUserId);
        }
    }

    @Test
    void getOwnerById_WithInvalidId_ShouldReturn404() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders.get("/api/restaurant-owners/9999"))
                .andExpect(status().isNotFound());
    }

    @Test
    void getOwnerById_ShouldReturnOwner() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders.get("/api/restaurant-owners/{ownerId}", testOwner.getOwnerId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ownerId", is(testOwner.getOwnerId().intValue())))
                .andExpect(jsonPath("$.user.id", is(testUser.getId().intValue())));
    }

    @Test
    void getOwnerByUserId_ShouldReturnOwner() throws Exception {
        mockMvc.perform(MockMvcRequestBuilders.get("/api/restaurant-owners/user/{userId}", testUser.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.ownerId", is(testOwner.getOwnerId().intValue())))
                .andExpect(jsonPath("$.user.id", is(testUser.getId().intValue())));
    }
} 