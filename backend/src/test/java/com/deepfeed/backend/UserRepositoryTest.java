package com.deepfeed.backend;


import com.deepfeed.backend.model.User;
import com.deepfeed.backend.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@Transactional
public class UserRepositoryTest {

    @Autowired
    private UserRepository userRepository;

    @Test
    void testCreateAndFetchUser() {
        // Create and save a new user
        User user = new User();
        user.setUsername("testuser");
        user.setEmail("test@example.com");
        user.setPasswordHash("fakepassword123");
        user.setCreatedAt(Timestamp.from(Instant.now()));

        User savedUser = userRepository.save(user);

        // Fetch the user back
        Optional<User> fetched = userRepository.findById(savedUser.getId());

        assertTrue(fetched.isPresent(), "User should be found in the database");
        assertEquals("testuser", fetched.get().getUsername());
        assertEquals("fakepassword123", fetched.get().getPasswordHash());
    }
}

