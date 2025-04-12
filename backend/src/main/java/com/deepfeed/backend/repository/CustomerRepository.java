package com.deepfeed.backend.repository;

import com.deepfeed.backend.model.Customer;
import com.deepfeed.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    Optional<Customer> findByUser(User user);
}

