package com.deepfeed.backend.service;

import com.deepfeed.backend.model.Cart;

public interface CartService {

    // Makes sure a customer always has a cart (and a single cart).
    Cart getOrCreateCart(Long customerId);
    Cart addItemToCart(Long customerId, Long menuItemId, int quantity, String specialInstructions);
    Cart updateItemQuantity(Long customerId, Long menuItemId, int newQuantity);
    void removeItemFromCart(Long customerId, Long menuItemId);
    void clearCart(Long customerId);
}
