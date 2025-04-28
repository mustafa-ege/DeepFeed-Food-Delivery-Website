package com.deepfeed.backend.repository;

import com.deepfeed.backend.model.ChatRoom;
import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ChatRoomRepository extends JpaRepository<ChatRoom, Long> {
    
    Optional<ChatRoom> findByOrder(Order order);
    
    @Query("SELECT cr FROM ChatRoom cr JOIN cr.participants p WHERE p.id = :userId")
    List<ChatRoom> findByParticipantId(@Param("userId") Long userId);
    
    @Query("SELECT COUNT(m) FROM Message m JOIN m.chatRoom cr JOIN cr.participants p " +
           "WHERE p.id = :userId AND m.isRead = false AND m.sender.id <> :userId")
    Long countUnreadMessagesByUserId(@Param("userId") Long userId);
} 