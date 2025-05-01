package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.Customer;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.repository.CustomerRepository;
import com.deepfeed.backend.repository.UserRepository;
import com.deepfeed.backend.service.CustomerService;
import com.deepfeed.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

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
}
