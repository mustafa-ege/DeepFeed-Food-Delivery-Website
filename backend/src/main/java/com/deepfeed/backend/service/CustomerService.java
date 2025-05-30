package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Customer;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.Restaurant;
import java.util.Set;

public interface CustomerService {
    Customer getCustomerById(Long customerId);
    Customer getCustomerByUserId(Long userId);
    Customer registerCustomer(Long userId, String address);
    Customer updateAddress(Long customerId, String newAddress);
    Customer addDefaultCustomer(Long userId, String address);
    Customer createCustomer(Customer customer);
    
    // Favorite restaurants methods
    Set<Restaurant> getFavoriteRestaurants(Long customerId);
    Customer addFavoriteRestaurant(Long customerId, Long restaurantId);
    Customer removeFavoriteRestaurant(Long customerId, Long restaurantId);
}
