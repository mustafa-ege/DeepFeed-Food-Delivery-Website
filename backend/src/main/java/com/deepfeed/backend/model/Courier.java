package com.deepfeed.backend.model;

import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;
import lombok.EqualsAndHashCode;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "couriers")
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
public class Courier {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    private String phoneNumber;

    @Enumerated(EnumType.STRING)
    private CourierAvailabilityStatus availabilityStatus;

    private String vehicleDetails;

    private double averageRating;

    // Add review count field
    private Integer reviewCount = 0;

    // Add total deliveries field
    private Integer totalDeliveries = 0;

    private LocalDateTime createdAt;

    private Double latitude;
    private Double longitude;

    @ManyToMany
    @JoinTable(
        name = "courier_restaurants",
        joinColumns = @JoinColumn(name = "courier_id"),
        inverseJoinColumns = @JoinColumn(name = "restaurant_id")
    )
    private Set<Restaurant> registeredRestaurants = new HashSet<>();

    @PrePersist
    public void onCreate() {
        this.createdAt = LocalDateTime.now();
        if (this.availabilityStatus == null) {
            this.availabilityStatus = CourierAvailabilityStatus.UNAVAILABLE;
        }
    }


    // Helper method to add a restaurant with limit check
    public boolean addRestaurant(Restaurant restaurant) {
        // Make sure restaurant is not null
        if (restaurant == null) {
            return false;
        }
        
        // Check the size limit
        if (registeredRestaurants.size() >= 10) {
            return false;
        }
        
        // Try to add the restaurant to the set
        // The Set.add() method relies on equals/hashCode which might not be properly implemented
        // Ensure we're comparing by ID to avoid duplicate objects that are equal in identity
        
        // Check if we already have this restaurant (by ID)
        boolean alreadyRegistered = registeredRestaurants.stream()
                .anyMatch(r -> r.getId().equals(restaurant.getId()));
        
        if (alreadyRegistered) {
            return false;
        }
        
        return this.registeredRestaurants.add(restaurant);
    }
}
