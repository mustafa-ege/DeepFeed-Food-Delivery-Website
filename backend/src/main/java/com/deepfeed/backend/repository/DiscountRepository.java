package com.deepfeed.backend.repository;

import com.deepfeed.backend.model.Discount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DiscountRepository extends JpaRepository<Discount, Long> {
    List<Discount> findByActiveTrue();
    Optional<Discount> findByCodeAndActiveTrue(String code);
} 