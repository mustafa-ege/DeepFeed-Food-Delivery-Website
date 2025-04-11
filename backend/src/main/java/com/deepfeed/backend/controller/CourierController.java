package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.service.CourierService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/courier")
public class CourierController {

    @Autowired
    private CourierService courierService;
    // Create a new courier
    @PostMapping
    public ResponseEntity<Courier> createCourier(@RequestBody Courier courier) {
        Courier savedCourier = courierService.addCourier(courier);
        return ResponseEntity.ok(savedCourier);
    }
    @GetMapping
    public ResponseEntity<List<Courier>> getCouriers() {
        List<Courier> couriers = courierService.getAllCouriers();
        return ResponseEntity.ok(couriers);
    }

    // Update courier availability (mark as Available/Unavailable)
    @PutMapping("/{courierId}/availability")
    public ResponseEntity<Courier> updateAvailability(@PathVariable Long courierId,
                                                      @RequestBody String availabilityStatusStr) {
        System.out.println(availabilityStatusStr);
        Courier.AvailabilityStatus status = Courier.isAvailable(availabilityStatusStr);
        Courier updatedCourier = courierService.updateCourierAvailability(courierId, status);
        System.out.println(status);
        return ResponseEntity.ok(updatedCourier);
    }

    // Get couriers by availability status
    @GetMapping("/availability/{status}")
    public ResponseEntity<List<Courier>> getCouriersByAvailabilityStatus(@PathVariable Courier.AvailabilityStatus status) {
        List<Courier> couriers = courierService.getCouriersByAvailabilityStatus(status);
        return ResponseEntity.ok(couriers);
    }

    // Get courier by ID
    @GetMapping("/{courierId}")
    public ResponseEntity<Courier> getCourierById(@PathVariable Long courierId) {
        Optional<Courier> courierOptional = courierService.getCourierById(courierId);
        return courierOptional.map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build());
    }

}
