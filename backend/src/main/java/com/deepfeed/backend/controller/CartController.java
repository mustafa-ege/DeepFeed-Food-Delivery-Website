package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.Cart;
import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.service.CartService;
import com.deepfeed.backend.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;
    private final OrderService orderService;

    @GetMapping("/{customerId}")
    public ResponseEntity<Cart> getCart(@PathVariable Long customerId) {
        return ResponseEntity.ok(cartService.getOrCreateCart(customerId));
    }

    @PostMapping("/add")
    public ResponseEntity<Cart> addItem(
            @RequestParam Long customerId,
            @RequestParam Long menuItemId,
            @RequestParam int quantity,
            @RequestParam(required = false) String specialInstructions
    ) {
        return ResponseEntity.ok(cartService.addItemToCart(customerId, menuItemId, quantity, specialInstructions));
    }

    @PatchMapping("/update")
    public ResponseEntity<Cart> updateItemQuantity(
            @RequestParam Long customerId,
            @RequestParam Long menuItemId,
            @RequestParam int quantity
    ) {
        return ResponseEntity.ok(cartService.updateItemQuantity(customerId, menuItemId, quantity));
    }

    @DeleteMapping("/remove")
    public ResponseEntity<Void> removeItem(
            @RequestParam Long customerId,
            @RequestParam Long menuItemId
    ) {
        cartService.removeItemFromCart(customerId, menuItemId);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/clear/{customerId}")
    public ResponseEntity<Void> clearCart(@PathVariable Long customerId) {
        cartService.clearCart(customerId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/checkout")
    public ResponseEntity<Order> checkoutCart(
            @RequestParam Long customerId,
            @RequestParam String deliveryAddress
    ) {
        return ResponseEntity.ok(orderService.placeOrderFromCart(customerId, deliveryAddress));
    }

}
