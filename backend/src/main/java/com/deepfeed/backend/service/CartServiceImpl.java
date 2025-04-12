package com.deepfeed.backend.service;

import com.deepfeed.backend.model.*;
import com.deepfeed.backend.repository.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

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

    @Override
    @Transactional
    public Cart getOrCreateCart(Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new EntityNotFoundException("Customer not found"));

        return cartRepository.findByCustomerWithItems(customer)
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
    @Transactional
    public Cart addItemToCart(Long customerId, Long menuItemId, int quantity, String specialInstructions) {
        Cart cart = getOrCreateCart(customerId);
        MenuItem menuItem = menuItemRepository.findById(menuItemId)
                .orElseThrow(() -> new EntityNotFoundException("Menu item not found"));

        Optional<CartItem> existingItem = cartItemRepository.findByCartAndMenuItem(cart, menuItem);

        if (existingItem.isPresent()) {
            CartItem item = existingItem.get();
            item.setQuantity(item.getQuantity() + quantity);
            cartItemRepository.save(item);
        } else {
            CartItem item = new CartItem();
            item.setCart(cart);
            item.setMenuItem(menuItem);
            item.setQuantity(quantity);
            item.setSpecialInstructions(specialInstructions);
            cartItemRepository.save(item);
        }

        return refreshCartTotals(cart);
    }

    @Override
    @Transactional
    public Cart updateItemQuantity(Long customerId, Long menuItemId, int newQuantity) {
        // Get customer and validate it exists
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new EntityNotFoundException("Customer not found"));

        // Get cart with items using the repository method that fetches the cart with its items
        Cart cart = cartRepository.findByCustomerWithItems(customer)
                .orElseThrow(() -> new EntityNotFoundException("Cart not found for customer"));

        // Find menu item
        MenuItem menuItem = menuItemRepository.findById(menuItemId)
                .orElseThrow(() -> new EntityNotFoundException("Menu item not found"));

        // Find the cart item directly from repository to ensure fresh state
        CartItem item = cartItemRepository.findByCartIdAndMenuItemId(cart.getId(), menuItemId)
                .orElseThrow(() -> new EntityNotFoundException("Cart item not found"));

        // Update the quantity
        item.setQuantity(newQuantity);
        cartItemRepository.save(item);

        // Force a flush to ensure changes are written to the database
        cartItemRepository.flush();

        // Refresh cart totals to reflect the updated quantity
        // Use a separate fetch to ensure we get the latest data
        return refreshCartTotals(cart);
    }

    @Override
    @Transactional
    public void removeItemFromCart(Long customerId, Long menuItemId) {
        Cart cart = getOrCreateCart(customerId);
        MenuItem menuItem = menuItemRepository.findById(menuItemId)
                .orElseThrow(() -> new EntityNotFoundException("Menu item not found"));

        // Delete the cart item from the database
        cartItemRepository.deleteByCartAndMenuItem(cart, menuItem);

        // Also remove it from the in-memory cart items collection to keep it in sync
        cart.getCartItems().removeIf(item -> item.getMenuItem().getId().equals(menuItemId));

        // Refresh cart totals after removing the item
        refreshCartTotals(cart);
    }

    @Override
    @Transactional
    public void clearCart(Long customerId) {
        Cart cart = getOrCreateCart(customerId);
        cartItemRepository.deleteAll(cart.getCartItems());
        cart.getCartItems().clear();
        cart.setTotalAmount(0.0);
        cart.setTotalCalories(0);
        cartRepository.save(cart);
    }

    @Transactional
    protected Cart refreshCartTotals(Cart cart) {
        // Reload cart with items to ensure we have the latest state
        Cart refreshedCart = cartRepository.findByIdWithItems(cart.getId())
                .orElseThrow(() -> new EntityNotFoundException("Cart not found"));

        double total = 0;
        int calories = 0;

        for (CartItem item : refreshedCart.getCartItems()) {
            double itemPrice = item.getMenuItem().getPrice() != null ? item.getMenuItem().getPrice() : 0.0;
            int itemCalories = item.getMenuItem().getCalories() != null ? item.getMenuItem().getCalories() : 0;

            total += itemPrice * item.getQuantity();
            calories += itemCalories * item.getQuantity();
        }

        refreshedCart.setTotalAmount(total);
        refreshedCart.setTotalCalories(calories);
        return cartRepository.save(refreshedCart);
    }
}