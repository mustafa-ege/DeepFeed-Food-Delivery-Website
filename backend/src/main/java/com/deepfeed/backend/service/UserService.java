package com.deepfeed.backend.service;

import com.deepfeed.backend.model.User;
import com.deepfeed.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;

    @Autowired
    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Method to add a default user to the database
    public User addDefaultUser() {
        // Create a default user with a hardcoded name
        User user = new User();
        user.setName("Default DeepFeed User");

        // Save the user to the database and return the saved user
        return userRepository.save(user);
    }

    // TODO, since email is already a column is this check relevant?

    public User createUser(User user) {
        // Check if email already exists
        if (userRepository.findByEmail(user.getEmail()) != null) {
            throw new IllegalStateException("Email already in use");
        }
        return userRepository.save(user);
    }

    // Method to get a user by ID from the database
    public User getUserById(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
    }
}



