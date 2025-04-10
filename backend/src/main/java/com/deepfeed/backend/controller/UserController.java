package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.User;
import com.deepfeed.backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class UserController {

    @Autowired
    private UserService userService;

    // Endpoint to add a default user
    @PostMapping("/addUser")
    public User addUser() {
        return userService.addDefaultUser();
    }

    // Endpoint to get a user by ID
    @GetMapping("/getUser/{id}")
    public User getUser(@PathVariable Long id) {
        return userService.getUserById(id);
    }
}
