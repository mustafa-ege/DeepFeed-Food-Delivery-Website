package com.deepfeed.backend.service;

import com.deepfeed.backend.model.*;
import com.deepfeed.backend.model.embeddable.CartItemId;
import com.deepfeed.backend.repository.*;
import com.deepfeed.backend.service.CartService;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.sql.Timestamp;
import java.time.Instant;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final CustomerRepository customerRepository;
    private final MenuItemRepository menuItemRepository;

    // Makes sure a customer always has a cart.
    @Override
    public Cart getOrCreateCart(Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new EntityNotFoundException("Customer not found"));

        return cartRepository.findByCustomer(customer)
                .orElseGet(() -> {
                    Cart newCart = new Cart();
                    newCart.setCustomer(customer);
                    newCart.setCreatedAt(Timestamp.from(Instant.now()));
                    newCart.setCheckedOut(false);
                    newCart.setTotalAmount(0.0);
                    newCart.setTotalCalories(0);
                    return cartRepository.save(newCart);
                });
    }

    @Override
    public Cart addItemToCart(Long customerId, Long menuItemId, int quantity, String specialInstructions) {
        Cart cart = getOrCreateCart(customerId);
        MenuItem menuItem = menuItemRepository.findById(menuItemId)
                .orElseThrow(() -> new EntityNotFoundException("Menu item not found"));

        CartItemId itemId = new CartItemId(cart.getId(), menuItem.getId());
        Optional<CartItem> existingItem = cartItemRepository.findById(itemId);

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            item.setQuantity(item.getQuantity() + quantity);
            cartItemRepository.save(item);
        } else {
            CartItem item = new CartItem();
            item.setId(itemId);
            item.setCart(cart);
            item.setMenuItem(menuItem);
            item.setQuantity(quantity);
            item.setSpecialInstructions(specialInstructions);
            cartItemRepository.save(item);
        }

        return refreshCartTotals(cart);
    }

    @Override
    public Cart updateItemQuantity(Long customerId, Long menuItemId, int newQuantity) {
        Cart cart = getOrCreateCart(customerId);
        CartItemId itemId = new CartItemId(cart.getId(), menuItemId);
        CartItem item = cartItemRepository.findById(itemId)
                .orElseThrow(() -> new EntityNotFoundException("Cart item not found"));

        item.setQuantity(newQuantity);
        cartItemRepository.save(item);

        return refreshCartTotals(cart);
    }

    @Override
    public void removeItemFromCart(Long customerId, Long menuItemId) {
        Cart cart = getOrCreateCart(customerId);
        CartItemId itemId = new CartItemId(cart.getId(), menuItemId);
        cartItemRepository.deleteById(itemId);
        refreshCartTotals(cart);
    }

    @Override
    public void clearCart(Long customerId) {
        Cart cart = getOrCreateCart(customerId);
        cartItemRepository.deleteAll(cart.getCartItems());
        cart.getCartItems().clear();
        cart.setTotalAmount(0.0);
        cart.setTotalCalories(0);
        cartRepository.save(cart);
    }

    private Cart refreshCartTotals(Cart cart) {
        double total = 0;
        int calories = 0;

        for (CartItem item : cartItemRepository.findByCart_Id(cart.getId())) {
            total += item.getMenuItem().getPrice().doubleValue() * item.getQuantity();
            calories += item.getMenuItem().getCalories() * item.getQuantity();
        }

        cart.setTotalAmount(total);
        cart.setTotalCalories(calories);
        return cartRepository.save(cart);
    }
}

