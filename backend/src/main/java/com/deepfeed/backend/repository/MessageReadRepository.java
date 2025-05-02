package com.deepfeed.backend.repository;

import com.deepfeed.backend.model.MessageRead;
import com.deepfeed.backend.model.Message;
import com.deepfeed.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MessageReadRepository extends JpaRepository<MessageRead, Long> {
    Optional<MessageRead> findByMessageAndUser(Message message, User user);
    List<MessageRead> findByMessage(Message message);
    List<MessageRead> findByUser(User user);
    void deleteByMessage(Message message);
} 