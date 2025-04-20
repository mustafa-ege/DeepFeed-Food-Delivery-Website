package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Customer;
import com.deepfeed.backend.model.User;

public interface CustomerService {
    Customer getCustomerById(Long customerId);
    Customer getCustomerByUserId(Long userId);
    Customer registerCustomer(Long userId, String address);
    Customer updateAddress(Long customerId, String newAddress);
    Customer addDefaultCustomer(Long userId, String address);
    Customer createCustomer(Customer customer);
}
