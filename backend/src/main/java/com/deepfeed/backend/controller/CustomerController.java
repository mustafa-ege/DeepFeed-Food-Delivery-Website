package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.Customer;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.repository.CustomerRepository;
import com.deepfeed.backend.repository.UserRepository;
import com.deepfeed.backend.service.CustomerService;
import com.deepfeed.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;
import java.util.Set;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;
    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;

    // Get customer by customer ID
    @GetMapping("/{id}")
    public ResponseEntity<Customer> getCustomerById(@PathVariable Long id) {
        return ResponseEntity.ok(customerService.getCustomerById(id));
    }

    // Get customer by user ID
    @GetMapping("/by-user/{userId}")
    public ResponseEntity<Customer> getCustomerByUserId(@PathVariable Long userId) {
        try {
            Customer customer = customerService.getCustomerByUserId(userId);
            return ResponseEntity.ok(customer);
        } catch (Exception e) {
            // If customer doesn't exist for this user, automatically create one with empty address
            try {
                Customer newCustomer = customerService.registerCustomer(userId, "");
                return ResponseEntity.ok(newCustomer);
            } catch (Exception ex) {
                // If that fails too, return not found
                return ResponseEntity.notFound().build();
            }
        }
    }

    @GetMapping("/by-username/{username}")
    public ResponseEntity<Customer> getCustomerByUsername(@PathVariable String username) {
        Optional<User> user = userRepository.findByUsername(username);

        if (user.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Optional<Customer> customer = customerRepository.findByUser(user.get());

        return customer.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }


    // Register a new customer with an existing userId
    @PostMapping("/register")
    public ResponseEntity<Customer> registerCustomer(
            @RequestParam Long userId,
            @RequestParam(required = false) String address) {
        return ResponseEntity.ok(customerService.registerCustomer(userId, address));
    }

    // Update a customer's address
    @PatchMapping("/{customerId}/address")
    public ResponseEntity<Customer> updateAddress(
            @PathVariable Long customerId,
            @RequestParam String newAddress) {
        return ResponseEntity.ok(customerService.updateAddress(customerId, newAddress));
    }

    // Get customer's favorite restaurants
    @GetMapping("/{customerId}/favorites")
    public ResponseEntity<Set<Restaurant>> getFavoriteRestaurants(@PathVariable Long customerId) {
        try {
            System.out.println("Getting favorites for customer ID: " + customerId);
            Set<Restaurant> favorites = customerService.getFavoriteRestaurants(customerId);
            System.out.println("Found " + favorites.size() + " favorite restaurants");
            return ResponseEntity.ok(favorites);
        } catch (Exception e) {
            System.err.println("Error getting favorites: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.notFound().build();
        }
    }

    // Add a restaurant to favorites
    @PostMapping("/{customerId}/favorites/{restaurantId}")
    public ResponseEntity<Customer> addFavoriteRestaurant(
            @PathVariable Long customerId,
            @PathVariable Long restaurantId) {
        try {
            System.out.println("Adding restaurant " + restaurantId + " to favorites for customer " + customerId);
            Customer updatedCustomer = customerService.addFavoriteRestaurant(customerId, restaurantId);
            System.out.println("Successfully added restaurant to favorites");
            return ResponseEntity.ok(updatedCustomer);
        } catch (Exception e) {
            System.err.println("Error adding favorite: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.notFound().build();
        }
    }

    // Remove a restaurant from favorites
    @DeleteMapping("/{customerId}/favorites/{restaurantId}")
    public ResponseEntity<Customer> removeFavoriteRestaurant(
            @PathVariable Long customerId,
            @PathVariable Long restaurantId) {
        try {
            System.out.println("Removing restaurant " + restaurantId + " from favorites for customer " + customerId);
            Customer updatedCustomer = customerService.removeFavoriteRestaurant(customerId, restaurantId);
            System.out.println("Successfully removed restaurant from favorites");
            return ResponseEntity.ok(updatedCustomer);
        } catch (Exception e) {
            System.err.println("Error removing favorite: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.notFound().build();
        }
    }
}
