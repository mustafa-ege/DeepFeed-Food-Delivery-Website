package com.deepfeed.backend.repository;

import com.deepfeed.backend.model.Courier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourierRepository extends JpaRepository<Courier, Long> {
    List<Courier> findByAvailabilityStatus(Courier.AvailabilityStatus status);

}
