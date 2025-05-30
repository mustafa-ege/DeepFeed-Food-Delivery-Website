package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.Customer;
import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.RestaurantOwner;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.model.dto.AuthRequest;
import com.deepfeed.backend.model.dto.AuthResponse;
import com.deepfeed.backend.model.dto.SignupRequest;
import com.deepfeed.backend.model.dto.PasswordResetRequest;
import com.deepfeed.backend.model.dto.PasswordResetConfirm;
import com.deepfeed.backend.service.AuthService;
import com.deepfeed.backend.service.CourierService;
import com.deepfeed.backend.service.CustomerService;
import com.deepfeed.backend.service.RestaurantOwnerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final CustomerService customerService;
    private final RestaurantOwnerService restaurantOwnerService;
    private final CourierService courierService;

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody AuthRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/signup")
    public ResponseEntity<AuthResponse> signup(@Valid @RequestBody SignupRequest request) {
        User user = authService.signup(request);
        
        // Create role-specific entities based on user role
        switch (user.getRole()) {
            case CUSTOMER:
                Customer customer = new Customer();
                customer.setUser(user);
                customer.setAddress(request.getAddress());
                customer.setPhoneNumber(request.getPhoneNumber());
                customerService.createCustomer(customer);
                break;
                
            case RESTAURANT_OWNER:
                RestaurantOwner owner = new RestaurantOwner();
                owner.setUser(user);
                owner.setAddress(request.getAddress());
                owner.setPhoneNumber(request.getPhoneNumber());
                owner.setOwnedRestaurantIds(new java.util.ArrayList<>());
                restaurantOwnerService.createRestaurantOwner(owner);
                break;
                
            case COURIER:
                Courier courier = new Courier();
                courier.setUser(user);
                courier.setPhoneNumber(request.getPhoneNumber());
//                courier.setIsAvailable(false);
                courier.setAvailabilityStatus(CourierAvailabilityStatus.UNAVAILABLE);
                courierService.addCourier(courier);
                break;
        }
        
        // Return the authentication response
        return ResponseEntity.ok(AuthResponse.builder()
                .userId(user.getId())
                .username(user.getUsername())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole())
                .success(true)
                .message("User registered successfully")
                .build());
    }

    @PostMapping("/login/default-customer")
    public ResponseEntity<AuthResponse> loginAsDefaultCustomer() {
        return ResponseEntity.ok(authService.loginAsDefaultUser(UserRole.CUSTOMER));
    }

    @PostMapping("/login/default-admin")
    public ResponseEntity<AuthResponse> loginAsDefaultAdmin() {
        return ResponseEntity.ok(authService.loginAsDefaultUser(UserRole.ADMIN));
    }

    @PostMapping("/login/default-restaurant-owner")
    public ResponseEntity<AuthResponse> loginAsDefaultRestaurantOwner() {
        return ResponseEntity.ok(authService.loginAsDefaultUser(UserRole.RESTAURANT_OWNER));
    }

    @PostMapping("/login/default-courier")
    public ResponseEntity<AuthResponse> loginAsDefaultCourier() {
        return ResponseEntity.ok(authService.loginAsDefaultUser(UserRole.COURIER));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<AuthResponse> forgotPassword(@Valid @RequestBody PasswordResetRequest request) {
        return ResponseEntity.ok(authService.initiatePasswordReset(request.getUsername(), request.getEmail()));
    }

    @GetMapping("/validate-reset-token/{token}")
    public ResponseEntity<AuthResponse> validateResetToken(@PathVariable String token) {
        return ResponseEntity.ok(authService.validateResetToken(token));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<AuthResponse> resetPassword(@Valid @RequestBody PasswordResetConfirm request) {
        if (!request.getNewPassword().equals(request.getConfirmPassword())) {
            return ResponseEntity.badRequest().body(AuthResponse.builder()
                    .success(false)
                    .message("Passwords do not match")
                    .build());
        }
        return ResponseEntity.ok(authService.resetPassword(request.getToken(), request.getNewPassword()));
    }
} 