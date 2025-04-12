package com.deepfeed.backend.repository;
import com.deepfeed.backend.model.Cart;
import com.deepfeed.backend.model.CartItem;
import com.deepfeed.backend.model.MenuItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CartItemRepository extends JpaRepository<CartItem, Long> {

    @Query("SELECT c FROM CartItem c WHERE c.cart.id = :cartId AND c.menuItem.id = :menuItemId")
    Optional<CartItem> findByCartIdAndMenuItemId(@Param("cartId") Long cartId, @Param("menuItemId") Long menuItemId);

    Optional<CartItem> findByCartAndMenuItem(Cart cart, MenuItem menuItem);
    List<CartItem> findByCart_Id(Long cartId);
    void deleteByCartAndMenuItem(Cart cart, MenuItem menuItem);
}


