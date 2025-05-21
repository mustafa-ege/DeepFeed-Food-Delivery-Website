package com.deepfeed.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;

import java.sql.Timestamp;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "reviews")
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;

    @ManyToOne
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @ManyToOne
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    // Can reference either a restaurant or a courier, but not both
    @ManyToOne
    @JoinColumn(name = "restaurant_id")
    private Restaurant restaurant;

    @ManyToOne
    @JoinColumn(name = "courier_id")
    private Courier courier;

    @NotNull
    @Min(1)
    @Max(5)
    private Integer rating;

    @Column(length = 1000)
    private String comment;

    @Column(nullable = false)
    private Timestamp createdAt;

    // Flag to indicate if this review has been moderated
    private Boolean isModerated = false;

    // Type of review - "RESTAURANT" or "COURIER"
    @Column(nullable = false)
    private String reviewType;

    // Check that exactly one of restaurant or courier is set
    @PrePersist
    @PreUpdate
    private void validateReviewTarget() {
        boolean hasRestaurant = restaurant != null;
        boolean hasCourier = courier != null;

        if (hasRestaurant == hasCourier) {
            throw new IllegalStateException("Review must reference exactly one of restaurant or courier");
        }

        // Set the review type based on which entity is being reviewed
        this.reviewType = hasRestaurant ? "RESTAURANT" : "COURIER";
        
        // Set creation timestamp if it's a new entity
        if (this.createdAt == null) {
            this.createdAt = new Timestamp(System.currentTimeMillis());
        }
    }
} 