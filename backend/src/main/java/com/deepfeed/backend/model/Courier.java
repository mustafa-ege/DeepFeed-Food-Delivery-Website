package com.deepfeed.backend.model;

import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.Set;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "couriers")
public class Courier {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    private String phoneNumber;

    @Enumerated(EnumType.STRING)
    private CourierAvailabilityStatus availabilityStatus;

    private String vehicleDetails;

    private double averageRating;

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
        if (registeredRestaurants.size() >= 5) {
            return false;
        }
        return registeredRestaurants.add(restaurant);
    }
}
