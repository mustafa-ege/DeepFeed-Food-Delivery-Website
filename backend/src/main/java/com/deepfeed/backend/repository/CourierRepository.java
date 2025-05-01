package com.deepfeed.backend.repository;

import com.deepfeed.backend.model.Courier;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.enums.CourierAvailabilityStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CourierRepository extends JpaRepository<Courier, Long> {
    List<Courier> findByAvailabilityStatus(CourierAvailabilityStatus status);
    Optional<Courier> findByUser(User user);
}
