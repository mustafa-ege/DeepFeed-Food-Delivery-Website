package com.deepfeed.backend.service;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.dto.UserUpdateRequest;
import com.deepfeed.backend.model.enums.UserRole;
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

    @Override
    public User createUser(User user) {
        return userRepository.save(user);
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
        
        if (updateRequest.getName() != null && !updateRequest.getName().isEmpty()) {
            user.setName(updateRequest.getName());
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
        
        return userRepository.save(user);
    }

    @Override
    @Transactional
    public User updateUserRole(Long id, UserRole role) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found with ID: " + id));
        
        user.setRole(role);
        
        return userRepository.save(user);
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
}

