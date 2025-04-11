package com.deepfeed.backend.repository;
import com.deepfeed.backend.model.CartItem;
import com.deepfeed.backend.model.embeddable.CartItemId;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CartItemRepository extends JpaRepository<CartItem, CartItemId> {
    // Find all items in db where their cart_id matches this cartId
    List<CartItem> findByCart_Id(Long cartId);
}

