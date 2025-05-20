package com.deepfeed.backend.service;

import com.deepfeed.backend.model.*;
import com.deepfeed.backend.repository.*;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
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

        // Avoid joins that exclude carts with zero items
        return cartRepository.findByCustomer(customer)
                .orElseGet(() -> {
                    Cart newCart = new Cart();
                    newCart.setCustomer(customer);
                    newCart.setCreatedAt(Timestamp.from(Instant.now()));
                    newCart.setCheckedOut(false);
                    newCart.setTotalAmount(BigDecimal.ZERO);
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

            // Recalculate subtotal
            item.setSubtotal(item.getPriceAtCart().multiply(BigDecimal.valueOf(item.getQuantity())));
            cartItemRepository.save(item);
        } else {
            CartItem item = new CartItem();
            item.setCart(cart);
            item.setMenuItem(menuItem);
            item.setQuantity(quantity);

            item.setPriceAtCart(BigDecimal.valueOf(menuItem.getPrice())); // Save price snapshot
            item.setSubtotal(item.getPriceAtCart().multiply(BigDecimal.valueOf(quantity)));

            item.setSpecialInstructions(specialInstructions);

            cartItemRepository.save(item);
        }

        return refreshCartTotals(cart);
    }

    @Override
    @Transactional
    public Cart updateItemQuantity(Long customerId, Long menuItemId, int newQuantity) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new EntityNotFoundException("Customer not found"));

        Cart cart = cartRepository.findByCustomerWithItems(customer)
                .orElseThrow(() -> new EntityNotFoundException("Cart not found for customer"));

        CartItem item = cartItemRepository.findByCartIdAndMenuItemId(cart.getId(), menuItemId)
                .orElseThrow(() -> new EntityNotFoundException("Cart item not found"));

        if (newQuantity <= 0) {
            // If quantity is 0 or negative, remove the item completely
            cartItemRepository.delete(item);
        } else {
            item.setQuantity(newQuantity);

            // Recalculate subtotal
            item.setSubtotal(item.getPriceAtCart().multiply(BigDecimal.valueOf(newQuantity)));

            cartItemRepository.save(item);
        }

        // Recalculate the cart totals
        return refreshCartTotals(cart);
    }

    @Override
    @Transactional
    public void removeItemFromCart(Long customerId, Long menuItemId) {
        Cart cart = getOrCreateCart(customerId);
        MenuItem menuItem = menuItemRepository.findById(menuItemId)
                .orElseThrow(() -> new EntityNotFoundException("Menu item not found"));

        // Find the cart item before deleting
        Optional<CartItem> optionalItem = cart.getCartItems().stream()
                .filter(item -> item.getMenuItem().getId().equals(menuItemId))
                .findFirst();

        if (optionalItem.isPresent()) {
            CartItem item = optionalItem.get();

            // Remove from database
            cartItemRepository.delete(item);

            // Remove from memory
            cart.getCartItems().remove(item);

            // Recalculate cart totals properly
            refreshCartTotals(cart);
        }
    }

    @Override
    @Transactional
    public void clearCart(Long customerId) {
        Cart cart = getOrCreateCart(customerId);

        if (!cart.getCartItems().isEmpty()) {
            cartItemRepository.deleteAll(cart.getCartItems());
            cart.getCartItems().clear();
        }

        // Reset totals
        cart.setTotalAmount(BigDecimal.ZERO);
        cart.setTotalCalories(0);
        cart.setCheckedOut(false); // Optional: reset checkout state

        cartRepository.save(cart);
    }


    @Transactional
    protected Cart refreshCartTotals(Cart cart) {
        // Reload cart with latest items
        Cart refreshedCart = cartRepository.findByIdWithItems(cart.getId())
                .orElseThrow(() -> new EntityNotFoundException("Cart not found"));

        BigDecimal totalAmount = BigDecimal.ZERO;
        int totalCalories = 0;

        for (CartItem item : refreshedCart.getCartItems()) {
            // Sum from CartItem subtotal
            if (item.getSubtotal() != null) {
                totalAmount = totalAmount.add(item.getSubtotal());
            }

            // Calories: still OK to read from menuItem calories
            if (item.getMenuItem() != null && item.getMenuItem().getCalories() != null) {
                totalCalories += item.getMenuItem().getCalories() * item.getQuantity();
            }
        }

        refreshedCart.setTotalAmount(totalAmount);
        refreshedCart.setTotalCalories(totalCalories);

        return cartRepository.save(refreshedCart);
    }

}