package com.deepfeed.backend.service;
import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.Customer;
import com.deepfeed.backend.model.RestaurantOwner;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.dto.UserUpdateRequest;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import com.deepfeed.backend.model.enums.UserRole;
import com.deepfeed.backend.repository.CourierRepository;
import com.deepfeed.backend.repository.CustomerRepository;
import com.deepfeed.backend.repository.RestaurantOwnerRepository;
import com.deepfeed.backend.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final CourierRepository courierRepository;
    private final CustomerRepository customerRepository;
    private final RestaurantOwnerRepository restaurantOwnerRepository;

    @Override
    @Transactional
    public User createUser(User user) {
        User savedUser = userRepository.save(user);
        
        // Create role-specific entity based on the user's role
        createRoleSpecificEntity(savedUser);
        
        return savedUser;
    }

    /**
     * Creates role-specific entities based on the user's role
     */
    private void createRoleSpecificEntity(User user) {
        switch (user.getRole()) {
            case COURIER:
                createCourierForUser(user);
                break;
            case CUSTOMER:
                createCustomerForUser(user);
                break;
            case RESTAURANT_OWNER:
                createRestaurantOwnerForUser(user);
                break;
            default:
                // No special entity needed for ADMIN role
                break;
        }
    }

    /**
     * Creates a Courier entity for a user if one doesn't exist
     */
    private void createCourierForUser(User user) {
        // Check if a courier already exists for this user
        Optional<Courier> existingCourier = courierRepository.findByUser(user);
        
        if (existingCourier.isEmpty()) {
            // Create a new courier
            Courier courier = new Courier();
            courier.setUser(user);
            courier.setVehicleDetails("Not specified");
            courier.setAverageRating(4.0);
            courier.setAvailabilityStatus(CourierAvailabilityStatus.UNAVAILABLE);
            courier.setPhoneNumber("Not provided");
            
            courierRepository.save(courier);
        }
    }

    /**
     * Creates a Customer entity for a user if one doesn't exist
     */
    private void createCustomerForUser(User user) {
        // Check if a customer already exists for this user
        Optional<Customer> existingCustomer = customerRepository.findByUser(user);
        
        if (existingCustomer.isEmpty()) {
            // Create a new customer
            Customer customer = new Customer();
            customer.setUser(user);
            customer.setAddress(""); // Empty address by default
            
            customerRepository.save(customer);
        }
    }

    /**
     * Creates a RestaurantOwner entity for a user if one doesn't exist
     */
    private void createRestaurantOwnerForUser(User user) {
        // Check if a restaurant owner already exists for this user
        Optional<RestaurantOwner> existingOwner = restaurantOwnerRepository.findByUser(user);
        
        if (existingOwner.isEmpty()) {
            // Create a new restaurant owner
            RestaurantOwner owner = new RestaurantOwner();
            owner.setUser(user);
            
            restaurantOwnerRepository.save(owner);
        }
    }

    @Override
    public Optional<User> getUserById(Long id) {
        return userRepository.findById(id);
    }

    @Override
    public Optional<User> getUserByUsername(String username) {
        return userRepository.findByUsername(username);
    }

    @Override
    public Optional<User> getUserByEmail(String email) {
        return userRepository.findByEmail(email);
    }

    @Override
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Override
    public List<User> getUsersByRole(UserRole role) {
        return userRepository.findAll().stream()
                .filter(user -> user.getRole() == role)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public User updateUser(Long id, UserUpdateRequest updateRequest) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found with ID: " + id));
        
        UserRole previousRole = user.getRole();
        boolean roleChanged = updateRequest.getRole() != null && updateRequest.getRole() != previousRole;
        
        if (updateRequest.getName() != null && !updateRequest.getName().isEmpty()) {
            user.setName(updateRequest.getName());
        }
        
        if (updateRequest.getUsername() != null && !updateRequest.getUsername().isEmpty()) {
            // Check if username is already taken by another user
            Optional<User> existingUser = userRepository.findByUsername(updateRequest.getUsername());
            if (existingUser.isPresent() && !existingUser.get().getId().equals(id)) {
                throw new IllegalArgumentException("Username already taken");
            }
            user.setUsername(updateRequest.getUsername());
        }
        
        if (updateRequest.getEmail() != null && !updateRequest.getEmail().isEmpty()) {
            user.setEmail(updateRequest.getEmail());
        }
        
        if (updateRequest.getRole() != null) {
            user.setRole(updateRequest.getRole());
        }
        
        if (updateRequest.getPassword() != null && !updateRequest.getPassword().isEmpty()) {
            // In a real application, you'd hash the password here
            user.setPasswordHash(updateRequest.getPassword());
        }
        
        // Update ban status if provided
        if (updateRequest.getBanned() != null) {
            user.setBanned(updateRequest.getBanned());
            
            // If banning the user
            if (updateRequest.getBanned()) {
                user.setBannedUntil(updateRequest.getBannedUntil()); // null for permanent, timestamp for temporary
                user.setBanReason(updateRequest.getBanReason());
            } else {
                // If unbanning the user
                user.setBannedUntil(null);
                user.setBanReason(null);
            }
        }
        
        User savedUser = userRepository.save(user);
        
        // If role changed, create appropriate role-specific entity
        if (roleChanged) {
            createRoleSpecificEntity(savedUser);
        }
        
        return savedUser;
    }

    @Override
    @Transactional
    public User updateUserRole(Long id, UserRole role) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found with ID: " + id));
        
        UserRole previousRole = user.getRole();
        boolean roleChanged = role != previousRole;
        
        user.setRole(role);
        User savedUser = userRepository.save(user);
        
        // If role changed, create appropriate role-specific entity
        if (roleChanged) {
            createRoleSpecificEntity(savedUser);
        }
        
        return savedUser;
    }

    @Override
    @Transactional
    public User resetPassword(Long id, String newPassword) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found with ID: " + id));
        
        // In a real application, you'd hash the password here
        user.setPasswordHash(newPassword);
        
        return userRepository.save(user);
    }

    @Override
    public void deleteUser(Long id) {
        if (!userRepository.existsById(id)) {
            throw new EntityNotFoundException("User not found");
        }
        userRepository.deleteById(id);
    }

    @Override
    public boolean existsByUsername(String username) {
        return userRepository.existsByUsername(username);
    }

    @Override
    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(email);
    }

    @Override
    public User addDefaultUser() {
        return userRepository.findByUsername("admin").orElseGet(() -> {
            User user = new User();
            user.setUsername("admin");
            user.setPasswordHash("admin123");
            user.setEmail("admin@deepfeed.com");
            user.setName("Default Admin");
            user.setRole(UserRole.ADMIN);
            user.setCreatedAt(new Timestamp(System.currentTimeMillis()));
            return userRepository.save(user);
        });
    }

    @Override
    @Transactional
    public User banUser(Long id, String reason, Timestamp until) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found with ID: " + id));
        
        user.setBanned(true);
        user.setBannedUntil(until); // null for permanent ban
        user.setBanReason(reason);
        
        return userRepository.save(user);
    }

    @Override
    @Transactional
    public User unbanUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found with ID: " + id));
        
        user.setBanned(false);
        user.setBannedUntil(null);
        user.setBanReason(null);
        
        return userRepository.save(user);
    }

    @Override
    public User getSystemUser() {
        // Look for existing system user or create it if not exists
        return userRepository.findByUsername("system")
                .orElseGet(() -> {
                    User system = new User();
                    system.setUsername("system");
                    system.setPasswordHash("not-applicable");
                    system.setEmail("system@deepfeed.com");
                    system.setName("System Notifications");
                    system.setRole(UserRole.ADMIN); // Using ADMIN role for system messages
                    system.setCreatedAt(new Timestamp(System.currentTimeMillis()));
                    return userRepository.save(system);
                });
    }
}

