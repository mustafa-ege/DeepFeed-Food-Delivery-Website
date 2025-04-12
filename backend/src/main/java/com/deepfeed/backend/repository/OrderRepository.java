package com.deepfeed.backend.repository;
import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.Customer;
import com.deepfeed.backend.model.enums.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByCustomer(Customer customer);

    // Find orders by status
    List<Order> findByOrderStatus(OrderStatus status);


}

