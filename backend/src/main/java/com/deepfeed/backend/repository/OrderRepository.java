package com.deepfeed.backend.repository;
import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.Customer;
import com.deepfeed.backend.model.enums.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByCustomer(Customer customer);

    // Find orders by status
    List<Order> findByOrderStatus(OrderStatus status);

    // Find orders by restaurant ID
    List<Order> findByRestaurantId(Long restaurantId);

    List<Order> findByCourierId(Long courierId);
    List<Order> findByCourierIdAndOrderStatus(Long courierId, OrderStatus status);
    List<Order> findByCourierIdAndOrderStatusIn(Long courierId, List<OrderStatus> statuses);



    List<Order> findByCustomerOrderByPlacedAtDesc(Customer customer);
}

