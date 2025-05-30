package com.deepfeed.backend.repository;

import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.enums.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);

    Optional<User> findByEmail(String email);

    boolean existsByUsername(String username);

    boolean existsByEmail(String email);

    List<User> findByNameContainingIgnoreCaseOrUsernameContainingIgnoreCase(String name, String username);

    List<User> findByRole(UserRole role);

    Optional<User> findByResetToken(String resetToken);
}


