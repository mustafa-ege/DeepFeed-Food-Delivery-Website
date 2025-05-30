package com.deepfeed.backend.repository;

import com.deepfeed.backend.model.Settings;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SettingsRepository extends JpaRepository<Settings, Long> {
    // Since we'll have only one settings record, we can use findFirst
    Settings findFirstByOrderByIdAsc();
} 