package com.deepfeed.backend.model;

import com.deepfeed.backend.model.embeddable.CartItemId;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "cart_items") // for Order class
public class CartItem {

    @EmbeddedId
    private CartItemId id;

    @MapsId("cartId") // Links this field to id.menuItemId
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "cart_id", nullable = false)
    private Cart cart;

    @MapsId("menuItemId") //  Links this field to id.menuItemId
    @ManyToOne
    @JoinColumn(name = "menu_item_id")
    private MenuItem menuItem;

    private int quantity;

    private String specialInstructions;
}


