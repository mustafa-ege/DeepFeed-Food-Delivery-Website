package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Customer;
import com.deepfeed.backend.model.Restaurant;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.repository.CustomerRepository;
import com.deepfeed.backend.repository.RestaurantRepository;
import com.deepfeed.backend.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class CustomerServiceImpl implements CustomerService {

    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final RestaurantRepository restaurantRepository;

    @Override
    public Customer getCustomerById(Long customerId) {
        return customerRepository.findById(customerId)
                .orElseThrow(() -> new EntityNotFoundException("Customer not found"));
    }

    @Override
    public Customer getCustomerByUserId(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        return customerRepository.findByUser(user)
                .orElseThrow(() -> new EntityNotFoundException("Customer not found for user"));
    }

    @Override
    public Customer registerCustomer(Long userId, String address) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found"));

        Customer customer = new Customer();
        customer.setUser(user);
        customer.setAddress(address);

        return customerRepository.save(customer);
    }

    @Override
    public Customer updateAddress(Long customerId, String newAddress) {
        Customer customer = getCustomerById(customerId);
        customer.setAddress(newAddress);
        return customerRepository.save(customer);
    }

    @Override
    public Customer addDefaultCustomer(Long userId, String address) {
        Customer customer = new Customer();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + userId));
        customer.setUser(user);
        customer.setAddress(address);
        customerRepository.save(customer);
        return customer;
    }

    @Override
    public Customer createCustomer(Customer customer) {
        return customerRepository.save(customer);
    }

    @Override
    public Set<Restaurant> getFavoriteRestaurants(Long customerId) {
        Customer customer = getCustomerById(customerId);
        return customer.getFavoriteRestaurants();
    }

    @Override
    public Customer addFavoriteRestaurant(Long customerId, Long restaurantId) {
        Customer customer = getCustomerById(customerId);
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new EntityNotFoundException("Restaurant not found"));
        
        customer.getFavoriteRestaurants().add(restaurant);
        return customerRepository.save(customer);
    }

    @Override
    public Customer removeFavoriteRestaurant(Long customerId, Long restaurantId) {
        Customer customer = getCustomerById(customerId);
        Restaurant restaurant = restaurantRepository.findById(restaurantId)
                .orElseThrow(() -> new EntityNotFoundException("Restaurant not found"));
        
        customer.getFavoriteRestaurants().remove(restaurant);
        return customerRepository.save(customer);
    }
}

