package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Customer;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

@SpringBootTest
public class CustomerServiceTest {

    @Autowired private CustomerService customerService;
    @Autowired
    private UserRepository userRepository;

    @Test
    void testRegisterCustomerWithValidUser() {
        // Generate unique identifiers
        String uniqueId = UUID.randomUUID().toString().substring(0, 8);
        long timestamp = System.currentTimeMillis();
        
        // Create and save a valid User with unique fields
        User user = new User();
        user.setUsername("testuser_" + uniqueId);
        user.setPasswordHash("secret123");
        user.setEmail("test_" + uniqueId + "@example.com");
        user.setCreatedAt(Timestamp.from(Instant.now()));
        user = userRepository.save(user);

        // Register Customer using that user
        Customer customer = customerService.registerCustomer(user.getId(), "Test Address " + timestamp);

        // Fetch the user again via customer and validate fields
        User fetchedUser = customer.getUser();
        assertNotNull(fetchedUser, "User inside Customer should not be null");
        assertEquals(user.getUsername(), fetchedUser.getUsername());
        assertEquals("secret123", fetchedUser.getPasswordHash());

        // Optional debug output
        System.out.println("Customer registered with user:");
        System.out.println(" - username: " + fetchedUser.getUsername());
        System.out.println(" - passwordHash: " + fetchedUser.getPasswordHash());
    }
}
