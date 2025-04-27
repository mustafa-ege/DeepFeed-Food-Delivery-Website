package com.deepfeed.backend.repository;
import com.deepfeed.backend.model.Cart;
import com.deepfeed.backend.model.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface CartRepository extends JpaRepository<Cart, Long> {

    // // When you need to access cartItems safely (e.g., in services/tests)
    // org.hibernate.LazyInitializationException: failed to lazily initialize a collection of role: com.deepfeed.backend.model.Cart.cartItems: could not initialize proxy - no Session
    @Query("SELECT c FROM Cart c LEFT JOIN FETCH c.cartItems WHERE c.customer = :customer AND c.isCheckedOut = false")
    Optional<Cart> findByCustomerWithItems(@Param("customer") Customer customer);


    // Standard: when you don't need cart items eagerly
    Optional<Cart> findByCustomer(Customer customer);

    // Useful in tests or updates after modifying items
    @Query("SELECT c FROM Cart c LEFT JOIN FETCH c.cartItems WHERE c.id = :id")
    Optional<Cart> findByIdWithItems(@Param("id") Long id);

}



