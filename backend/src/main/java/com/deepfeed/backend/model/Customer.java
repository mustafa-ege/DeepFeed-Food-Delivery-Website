package com.deepfeed.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "customers") // for Order class
@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"}) //  solves lazy-loading proxy issues
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    // Address can be an entity in the future
    private String address;
    
    // Phone number for contact
    private String phoneNumber;
}
