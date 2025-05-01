package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.service.AdminCourierService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/admin/courier")
public class AdminCourierController {

    @Autowired
    private AdminCourierService adminCourierService;

    // Create a new courier
    @PostMapping
    public ResponseEntity<Courier> createCourier(@RequestBody Courier courier) {
        Courier savedCourier = adminCourierService.addCourier(courier);
        return ResponseEntity.ok(savedCourier);
    }

    // Get all couriers
    @GetMapping
    public ResponseEntity<List<Courier>> getAllCouriers() {
        List<Courier> couriers = adminCourierService.getAllCouriers();
        return ResponseEntity.ok(couriers);
    }

    // Get courier by ID
    @GetMapping("/{courierId}")
    public ResponseEntity<Courier> getCourierById(@PathVariable Long courierId) {
        Optional<Courier> courierOptional = adminCourierService.getCourierById(courierId);
        return courierOptional.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Get courier by user ID
    @GetMapping("/by-user/{userId}")
    public ResponseEntity<Courier> getCourierByUserId(@PathVariable Long userId) {
        try {
            Optional<Courier> courierOptional = adminCourierService.getCourierByUserId(userId);
            return courierOptional.map(ResponseEntity::ok)
                    .orElseGet(() -> ResponseEntity.notFound().build());
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    // Update courier details
    @PutMapping("/{courierId}")
    public ResponseEntity<Courier> updateCourier(@PathVariable Long courierId, @RequestBody Courier courier) {
        if (!courierId.equals(courier.getId())) {
            return ResponseEntity.badRequest().build();
        }
        Courier updatedCourier = adminCourierService.updateCourier(courier);
        return ResponseEntity.ok(updatedCourier);
    }

    // Delete courier
    @DeleteMapping("/{courierId}")
    public ResponseEntity<Void> deleteCourier(@PathVariable Long courierId) {
        adminCourierService.deleteCourier(courierId);
        return ResponseEntity.noContent().build();
    }

    // Get couriers by availability status
    @GetMapping("/availability/{availabilityStatus}")
    public ResponseEntity<List<Courier>> getCouriersByAvailabilityStatus(@PathVariable CourierAvailabilityStatus availabilityStatus) {
        List<Courier> couriers = adminCourierService.getCouriersByAvailabilityStatus(availabilityStatus);
        return ResponseEntity.ok(couriers);
    }

    // Create default courier for testing
    @PostMapping("/default")
    public ResponseEntity<Courier> createDefaultCourier() {
        Courier savedCourier = adminCourierService.addDefaultCourier();
        return ResponseEntity.ok(savedCourier);
    }

}