package com.deepfeed.backend;

import com.deepfeed.backend.model.RestaurantOwner;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.repository.RestaurantOwnerRepository;
import com.deepfeed.backend.repository.RestaurantRepository;
import com.deepfeed.backend.repository.UserRepository;
import com.deepfeed.backend.service.RestaurantOwnerService;
import com.deepfeed.backend.service.UserService;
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

    @BeforeEach
    void setUp() {
        // Create a test user
        User user = new User();
        user.setName("Test Owner");
        user.setUsername("testowner" + System.currentTimeMillis());
        user.setEmail("testowner" + System.currentTimeMillis() + "@example.com");
        user.setPasswordHash("password123");
        user.setRole(UserRole.RESTAURANT_OWNER);
        user.setCreatedAt(Timestamp.from(Instant.now()));
        testUser = userRepository.save(user);

        // Create test restaurants
        Restaurant restaurant = new Restaurant();
        restaurant.setName("Test Restaurant");
        restaurant.setAddress("123 Test Street");
        restaurant.setAddressId(1);
        restaurant.setStatus("OPEN");
        restaurant.setUserId(testUser.getId());
        testRestaurant = restaurantRepository.save(restaurant);

        Restaurant restaurant2 = new Restaurant();
        restaurant2.setName("Another Test Restaurant");
        restaurant2.setAddress("456 Test Avenue");
        restaurant2.setAddressId(2);
        restaurant2.setStatus("OPEN");
        restaurant2.setUserId(testUser.getId());
        testRestaurant2 = restaurantRepository.save(restaurant2);

        // Register the user as a restaurant owner
        testOwner = ownerService.registerOwner(
                testUser.getId(),
                "555-1234",
                "Owner Address"
        );
    }

    @Test
    void getOwnerById_ShouldReturnOwner() {
        RestaurantOwner found = ownerService.getOwnerById(testOwner.getOwnerId());
        
        assertNotNull(found);
        assertEquals(testOwner.getOwnerId(), found.getOwnerId());
        assertEquals(testUser.getId(), found.getUser().getId());
        assertEquals("555-1234", found.getPhoneNumber());
        assertEquals("Owner Address", found.getAddress());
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
        // Create a new user
        User newUser = new User();
        newUser.setName("New Owner");
        newUser.setUsername("newowner" + System.currentTimeMillis());
        newUser.setEmail("newowner" + System.currentTimeMillis() + "@example.com");
        newUser.setPasswordHash("password123");
        newUser.setRole(UserRole.RESTAURANT_OWNER);
        newUser.setCreatedAt(Timestamp.from(Instant.now()));
        User savedUser = userRepository.save(newUser);
        
        // Register as owner
        RestaurantOwner newOwner = ownerService.registerOwner(
                savedUser.getId(),
                "555-5678",
                "New Owner Address"
        );
        
        assertNotNull(newOwner);
        assertNotNull(newOwner.getOwnerId());
        assertEquals(savedUser.getId(), newOwner.getUser().getId());
        assertEquals("555-5678", newOwner.getPhoneNumber());
        assertEquals("New Owner Address", newOwner.getAddress());
        assertTrue(newOwner.getOwnedRestaurantIds().isEmpty());
    }
    
    @Test
    void updateOwnerDetails_ShouldUpdateOwner() {
        RestaurantOwner updated = ownerService.updateOwnerDetails(
                testOwner.getOwnerId(),
                "555-9876",
                "Updated Address"
        );
        
        assertNotNull(updated);
        assertEquals(testOwner.getOwnerId(), updated.getOwnerId());
        assertEquals("555-9876", updated.getPhoneNumber());
        assertEquals("Updated Address", updated.getAddress());
        
        // Verify in database
        Optional<RestaurantOwner> fromDb = ownerRepository.findById(testOwner.getOwnerId());
        assertTrue(fromDb.isPresent());
        assertEquals("555-9876", fromDb.get().getPhoneNumber());
        assertEquals("Updated Address", fromDb.get().getAddress());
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