package com.deepfeed.backend.model;

import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.model.enums.PaymentStatus;
import com.fasterxml.jackson.annotation.JsonManagedReference;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.sql.Timestamp;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "orders")
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long orderId;

    @ManyToOne
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne
    @JoinColumn(name = "restaurant_id", nullable = false)
    private Restaurant restaurant;

    @ManyToOne
    @JoinColumn(name = "courier_id")
    private Courier courier;

    @ManyToMany
    @JoinTable(
            name = "order_rejected_couriers",
            joinColumns = @JoinColumn(name = "order_id"),
            inverseJoinColumns = @JoinColumn(name = "courier_id")
    )
    private Set<Courier> rejectedCouriers = new HashSet<>();


    @Enumerated(EnumType.STRING)
    private OrderStatus orderStatus;

    @Enumerated(EnumType.STRING)
    private PaymentStatus paymentStatus;

    private String specialInstructions;
    
    @Column(length = 500)
    private String rejectionReason; // Reason if the order is rejected
    
    @Column(length = 500)
    private String statusNotes; // Additional notes for status updates

    private BigDecimal totalAmount;
    private Integer totalCalories;

    private Timestamp placedAt;
    private Timestamp acceptedAt;
    private Timestamp pickedUpAt;
    private Timestamp deliveredAt;

    private Timestamp estimatedDeliveryTime; // Courier will set this after pick up

    @Column(nullable = false, length = 500)
    private String deliveryAddress;

    private Double deliveryLatitude;
    private Double deliveryLongitude;

    private Integer eta; // Estimated time of arrival in minutes

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonManagedReference
    private List<OrderItem> orderItems = new ArrayList<>();
    public void addRejectedCourier(Courier courier) {
        rejectedCouriers.add(courier);
    }

}