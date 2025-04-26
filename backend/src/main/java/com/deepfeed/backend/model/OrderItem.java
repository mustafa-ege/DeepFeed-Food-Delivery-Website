package com.deepfeed.backend.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "order_items", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"order_id", "menu_item_id"})
})
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class OrderItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;

    @ManyToOne
    @JoinColumn(name = "order_id", nullable = false)
    @JsonBackReference
    private Order order;

    @ManyToOne
    @JoinColumn(name = "menu_item_id", nullable = false)
    private MenuItem menuItem;

    private int quantity;

    @Column(nullable = false)
    private BigDecimal priceAtOrder;

    @Column(nullable = false)
    private BigDecimal subtotal; // quantity x priceAtOrder, directly send to frontend

    private Integer calories;
    
    // Helper getter methods for easier access
    @JsonProperty("order_id")
    public Long getOrderId() {
        return order != null ? order.getOrderId() : null;
    }
    
    @JsonProperty("menu_item_id")
    public Long getMenuItemId() {
        return menuItem != null ? menuItem.getId() : null;
    }
}