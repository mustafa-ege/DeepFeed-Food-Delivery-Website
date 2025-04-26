package com.deepfeed.backend.model;

//import com.deepfeed.backend.model.embeddable.CartItemId;
import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(
        name = "cart_items",
        uniqueConstraints = {
                @UniqueConstraint(columnNames = {"cart_id", "menu_item_id"})
        }
)
public class CartItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "cart_id", nullable = false)
    @JsonBackReference
    private Cart cart;

    @ManyToOne
    @JoinColumn(name = "menu_item_id", nullable = false)
    private MenuItem menuItem;

    // Add this derived property for JSON exposure
    @JsonProperty("menu_item_id")
    public Long getMenuItemId() {
        return menuItem != null ? menuItem.getId() : null;
    }

    @Column(nullable = false)
    private BigDecimal priceAtCart; // unit price at the moment customer added to cart

    @Column(nullable = false)
    private BigDecimal subtotal;   // subtotal = quantity × priceAtAdd

    private int quantity;
    private String specialInstructions;
}


