package com.deepfeed.backend.repository;
import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByCustomer(Customer customer);
    List<Order> findByOrderStatus(String status); // or use enum OrderStatus if you're using that
}

