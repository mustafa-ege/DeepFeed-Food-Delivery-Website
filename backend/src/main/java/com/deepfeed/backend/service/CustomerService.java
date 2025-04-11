package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Customer;

public interface CustomerService {
    Customer getCustomerById(Long customerId);
    Customer getCustomerByUserId(Long userId);
    Customer registerCustomer(Long userId, String defaultAddress);
    Customer updateDefaultAddress(Long customerId, String newAddress);
}
