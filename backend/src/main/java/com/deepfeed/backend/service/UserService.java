package com.deepfeed.backend.service;

import com.deepfeed.backend.model.User;
import com.deepfeed.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    // Method to add a default user to the database
    public User addDefaultUser() {
        // Create a default user with a hardcoded name
        User user = new User();
        user.setName("Default DeepFeed User");

        // Save the user to the database
        return userRepository.save(user);
    }

    // Method to get a user by ID from the database
    public User getUserById(Long id) {
        return userRepository.findById(id).orElse(null); // Return null if user is not found
    }
}
