package com.deepfeed.backend.service;

import com.deepfeed.backend.model.RestaurantOwner;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.repository.RestaurantOwnerRepository;
import com.deepfeed.backend.repository.RestaurantRepository;
import com.deepfeed.backend.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
public class RestaurantOwnerServiceTest {

    @Autowired
    private RestaurantOwnerService ownerService;

    @Autowired
    private UserService userService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private RestaurantOwnerRepository ownerRepository;

    private User testUser;
    private Restaurant testRestaurant;
    private Restaurant testRestaurant2;
    private RestaurantOwner testOwner;
    private String uniqueId;

    @BeforeEach
    void setUp() {
        // Clean up any existing test data before each test
        cleanup();
        
        // Generate unique identifiers for this test run
        uniqueId = UUID.randomUUID().toString().substring(0, 8);
        long timestamp = System.currentTimeMillis();
        
        // Create a test user with unique values
        User user = new User();
        user.setName("Test Owner");
        user.setUsername("testowner_" + uniqueId);
        user.setEmail("testowner_" + uniqueId + "@example.com");
        user.setPasswordHash("password123");
        user.setRole(UserRole.RESTAURANT_OWNER);
        user.setCreatedAt(Timestamp.from(Instant.now()));
        testUser = userRepository.save(user);

        // Create test restaurants with unique values
        Restaurant restaurant = new Restaurant();
        restaurant.setName("Test Restaurant " + uniqueId);
        restaurant.setAddress("123 Test Street " + timestamp);
        restaurant.setStatus("OPEN");
        restaurant.setUserId(testUser.getId());
        testRestaurant = restaurantRepository.save(restaurant);

        Restaurant restaurant2 = new Restaurant();
        restaurant2.setName("Another Test Restaurant " + uniqueId);
        restaurant2.setAddress("456 Test Avenue " + timestamp);
        restaurant2.setStatus("OPEN");
        restaurant2.setUserId(testUser.getId());
        testRestaurant2 = restaurantRepository.save(restaurant2);

        // Register the user as a restaurant owner
        testOwner = ownerService.registerOwner(
                testUser.getId(),
                "555-" + uniqueId,
                "Owner Address " + timestamp
        );
    }

    @AfterEach
    void cleanup() {
        try {
            // Clear owned restaurant IDs first to avoid constraint violations
            if (testOwner != null && testOwner.getOwnerId() != null) {
                testOwner.setOwnedRestaurantIds(null);
                ownerRepository.save(testOwner);
            }
            
            // Delete test data in proper order
            ownerRepository.deleteAll();
            restaurantRepository.deleteAll();
            userRepository.deleteAll();
        } catch (Exception e) {
            System.err.println("Warning: Cleanup failed with: " + e.getMessage());
        }
    }

    @Test
    void getOwnerById_ShouldReturnOwner() {
        RestaurantOwner found = ownerService.getOwnerById(testOwner.getOwnerId());
        
        assertNotNull(found);
        assertEquals(testOwner.getOwnerId(), found.getOwnerId());
        assertEquals(testUser.getId(), found.getUser().getId());
        assertEquals("555-" + uniqueId, found.getPhoneNumber());
        assertTrue(found.getAddress().startsWith("Owner Address"));
    }
    
    @Test
    void getOwnerById_WithInvalidId_ShouldThrowException() {
        assertThrows(EntityNotFoundException.class, () -> {
            ownerService.getOwnerById(999L);
        });
    }
    
    @Test
    void getOwnerByUserId_ShouldReturnOwner() {
        RestaurantOwner found = ownerService.getOwnerByUserId(testUser.getId());
        
        assertNotNull(found);
        assertEquals(testOwner.getOwnerId(), found.getOwnerId());
        assertEquals(testUser.getId(), found.getUser().getId());
    }
    
    @Test
    void getOwnerByUserId_WithInvalidId_ShouldThrowException() {
        assertThrows(EntityNotFoundException.class, () -> {
            ownerService.getOwnerByUserId(999L);
        });
    }
    
    @Test
    void registerOwner_ShouldCreateNewOwner() {
        // Create a new user with unique values
        String newUniqueId = UUID.randomUUID().toString().substring(0, 8);
        long timestamp = System.currentTimeMillis();
        
        User newUser = new User();
        newUser.setName("New Owner");
        newUser.setUsername("newowner_" + newUniqueId);
        newUser.setEmail("newowner_" + newUniqueId + "@example.com");
        newUser.setPasswordHash("password123");
        newUser.setRole(UserRole.RESTAURANT_OWNER);
        newUser.setCreatedAt(Timestamp.from(Instant.now()));
        User savedUser = userRepository.save(newUser);
        
        // Register as owner
        RestaurantOwner newOwner = ownerService.registerOwner(
                savedUser.getId(),
                "555-" + newUniqueId,
                "New Owner Address " + timestamp
        );
        
        assertNotNull(newOwner);
        assertNotNull(newOwner.getOwnerId());
        assertEquals(savedUser.getId(), newOwner.getUser().getId());
        assertEquals("555-" + newUniqueId, newOwner.getPhoneNumber());
        assertTrue(newOwner.getAddress().startsWith("New Owner Address"));
        assertTrue(newOwner.getOwnedRestaurantIds().isEmpty());
    }
    
    @Test
    void updateOwnerDetails_ShouldUpdateOwner() {
        String newPhone = "555-" + UUID.randomUUID().toString().substring(0, 4);
        String newAddress = "Updated Address " + System.currentTimeMillis();
        
        RestaurantOwner updated = ownerService.updateOwnerDetails(
                testOwner.getOwnerId(),
                newPhone,
                newAddress
        );
        
        assertNotNull(updated);
        assertEquals(testOwner.getOwnerId(), updated.getOwnerId());
        assertEquals(newPhone, updated.getPhoneNumber());
        assertEquals(newAddress, updated.getAddress());
        
        // Verify in database
        Optional<RestaurantOwner> fromDb = ownerRepository.findById(testOwner.getOwnerId());
        assertTrue(fromDb.isPresent());
        assertEquals(newPhone, fromDb.get().getPhoneNumber());
        assertEquals(newAddress, fromDb.get().getAddress());
    }
    
    @Test
    void addRestaurantToOwner_ShouldAddRestaurant() {
        RestaurantOwner updated = ownerService.addRestaurantToOwner(
                testOwner.getOwnerId(),
                testRestaurant.getId()
        );
        
        assertNotNull(updated);
        assertFalse(updated.getOwnedRestaurantIds().isEmpty());
        assertTrue(updated.getOwnedRestaurantIds().contains(testRestaurant.getId()));
        
        // Check in database
        RestaurantOwner fromDb = ownerRepository.findById(testOwner.getOwnerId()).orElseThrow();
        assertTrue(fromDb.getOwnedRestaurantIds().contains(testRestaurant.getId()));
    }
    
    @Test
    void addRestaurantToOwner_WhenAlreadyAdded_ShouldNotDuplicate() {
        // Add restaurant first time
        ownerService.addRestaurantToOwner(testOwner.getOwnerId(), testRestaurant.getId());
        
        // Add same restaurant second time
        RestaurantOwner updated = ownerService.addRestaurantToOwner(
                testOwner.getOwnerId(),
                testRestaurant.getId()
        );
        
        // Should still have only one entry
        assertEquals(1, updated.getOwnedRestaurantIds().size());
        assertEquals(testRestaurant.getId(), updated.getOwnedRestaurantIds().get(0));
    }
    
    @Test
    void removeRestaurantFromOwner_ShouldRemoveRestaurant() {
        // First add a restaurant
        ownerService.addRestaurantToOwner(testOwner.getOwnerId(), testRestaurant.getId());
        
        // Then remove it
        RestaurantOwner updated = ownerService.removeRestaurantFromOwner(
                testOwner.getOwnerId(),
                testRestaurant.getId()
        );
        
        // Should be empty again
        assertTrue(updated.getOwnedRestaurantIds().isEmpty());
        
        // Check in database
        RestaurantOwner fromDb = ownerRepository.findById(testOwner.getOwnerId()).orElseThrow();
        assertFalse(fromDb.getOwnedRestaurantIds().contains(testRestaurant.getId()));
    }
    
    @Test
    void getOwnedRestaurantIds_ShouldReturnIds() {
        // Add both test restaurants
        ownerService.addRestaurantToOwner(testOwner.getOwnerId(), testRestaurant.getId());
        ownerService.addRestaurantToOwner(testOwner.getOwnerId(), testRestaurant2.getId());
        
        // Get the list of IDs
        List<Long> restaurantIds = ownerService.getOwnedRestaurantIds(testOwner.getOwnerId());
        
        assertNotNull(restaurantIds);
        assertEquals(2, restaurantIds.size());
        assertTrue(restaurantIds.contains(testRestaurant.getId()));
        assertTrue(restaurantIds.contains(testRestaurant2.getId()));
    }
    
    @Test
    void getOwnedRestaurantIds_WhenEmpty_ShouldReturnEmptyList() {
        List<Long> restaurantIds = ownerService.getOwnedRestaurantIds(testOwner.getOwnerId());
        
        assertNotNull(restaurantIds);
        assertTrue(restaurantIds.isEmpty());
    }
} 