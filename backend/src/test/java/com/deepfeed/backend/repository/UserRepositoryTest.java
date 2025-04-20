package com.deepfeed.backend.repository;


import com.deepfeed.backend.model.User;
import jakarta.transaction.Transactional;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
public class UserRepositoryTest {

    @Autowired
    private UserRepository userRepository;

    @Test
    void testCreateAndFetchUser() {
        // Generate unique identifiers
        String uniqueId = UUID.randomUUID().toString().substring(0, 8);
        
        // Create and save a new user with unique values
        User user = new User();
        user.setUsername("testuser_" + uniqueId);
        user.setEmail("test_" + uniqueId + "@example.com");
        user.setPasswordHash("fakepassword123");
        user.setCreatedAt(Timestamp.from(Instant.now()));

        User savedUser = userRepository.save(user);

        // Fetch the user back
        Optional<User> fetched = userRepository.findById(savedUser.getId());

        assertTrue(fetched.isPresent(), "User should be found in the database");
        assertEquals(user.getUsername(), fetched.get().getUsername());
        assertEquals("fakepassword123", fetched.get().getPasswordHash());
    }
}

