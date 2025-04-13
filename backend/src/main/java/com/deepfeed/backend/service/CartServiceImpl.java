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


        cart.setTotalAmount(cart.getTotalAmount() + (menuItem.getPrice() * quantity));
        cart.setTotalCalories(cart.getTotalCalories() + (menuItem.getCalories() * quantity));

        return refreshCartTotals(cart);
    }

    @Override
    @Transactional
    public Cart updateItemQuantity(Long customerId, Long menuItemId, int newQuantity) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new EntityNotFoundException("Customer not found"));

        Cart cart = cartRepository.findByCustomerWithItems(customer)
                .orElseThrow(() -> new EntityNotFoundException("Cart not found for customer"));

        MenuItem menuItem = menuItemRepository.findById(menuItemId)
                .orElseThrow(() -> new EntityNotFoundException("Menu item not found"));

        CartItem item = cartItemRepository.findByCartIdAndMenuItemId(cart.getId(), menuItemId)
                .orElseThrow(() -> new EntityNotFoundException("Cart item not found"));

        int oldQuantity = item.getQuantity();
        int deltaQuantity = newQuantity - oldQuantity;

        double price = menuItem.getPrice() != null ? menuItem.getPrice() : 0.0;
        int calories = menuItem.getCalories() != null ? menuItem.getCalories() : 0;

        // Update the item quantity
        item.setQuantity(newQuantity);
        cartItemRepository.save(item);

        // Incrementally update the totals
        cart.setTotalAmount(cart.getTotalAmount() + (price * deltaQuantity));
        cart.setTotalCalories(cart.getTotalCalories() + (calories * deltaQuantity));

        return cartRepository.save(cart);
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

            double price = item.getMenuItem().getPrice() != null ? item.getMenuItem().getPrice() : 0.0;
            int calories = item.getMenuItem().getCalories() != null ? item.getMenuItem().getCalories() : 0;

            // Subtract the item's value from cart totals
            cart.setTotalAmount(cart.getTotalAmount() - (price * item.getQuantity()));
            cart.setTotalCalories(cart.getTotalCalories() - (calories * item.getQuantity()));

            // Remove from database and memory
            cartItemRepository.delete(item);
            cart.getCartItems().remove(item);

            cartRepository.save(cart);
        }
    }


    @Override
    @Transactional
    public void clearCart(Long customerId) {
        Cart cart = getOrCreateCart(customerId);

        // Remove all cart items from the database
        if (!cart.getCartItems().isEmpty()) {
            cartItemRepository.deleteAll(cart.getCartItems());
            cart.getCartItems().clear();
        }

        // Reset totals
        cart.setTotalAmount(0.0);
        cart.setTotalCalories(0);

        cartRepository.save(cart);
    }

    //  TODO, before you remove this do tests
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