package com.deepfeed.backend.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "restaurant_owners")
public class RestaurantOwner {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long ownerId;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    // Contact information
    private String phoneNumber;
    private String address;
    
    // Store a list of restaurant IDs owned by this owner
    @ElementCollection
    @CollectionTable(
        name = "owner_restaurants", 
        joinColumns = @JoinColumn(name = "owner_id"),
        uniqueConstraints = @UniqueConstraint(columnNames = {"owner_id", "restaurant_id"})
    )
    @Column(name = "restaurant_id")
    private List<Long> ownedRestaurantIds = new ArrayList<>();
} 