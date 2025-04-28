package com.deepfeed.backend.service;

import com.deepfeed.backend.model.ChatRoom;
import com.deepfeed.backend.model.Message;
import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.repository.ChatRoomRepository;
import com.deepfeed.backend.repository.MessageRepository;
import com.deepfeed.backend.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.sql.Timestamp;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class ChatServiceImpl implements ChatService {

    private final ChatRoomRepository chatRoomRepository;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public ChatRoom createChatRoom(Order order) {
        // Check if chat room already exists for this order
        return chatRoomRepository.findByOrder(order)
                .orElseGet(() -> {
                    ChatRoom chatRoom = new ChatRoom();
                    chatRoom.setOrder(order);
                    chatRoom.setCreatedAt(new Timestamp(System.currentTimeMillis()));
                    
                    // Add all relevant participants
                    Set<User> participants = new HashSet<>();
                    participants.add(order.getCustomer().getUser());
                    
                    // Get restaurant owner user
                    User restaurantUser = userRepository.findById(order.getRestaurant().getUserId())
                            .orElseThrow(() -> new EntityNotFoundException("Restaurant user not found"));
                    participants.add(restaurantUser);
                    
                    if (order.getCourier() != null) {
                        participants.add(order.getCourier().getUser());
                    }
                    chatRoom.setParticipants(participants);
                    
                    return chatRoomRepository.save(chatRoom);
                });
    }

    @Override
    @Transactional
    public ChatRoom getChatRoomByOrder(Order order) {
        return chatRoomRepository.findByOrder(order)
                .orElseGet(() -> createChatRoom(order));
    }

    @Override
    public List<ChatRoom> getChatRoomsByUser(User user) {
        return chatRoomRepository.findByParticipantId(user.getId());
    }

    @Override
    @Transactional
    public Message sendMessage(ChatRoom chatRoom, User sender, String content) {
        Message message = new Message();
        message.setChatRoom(chatRoom);
        message.setSender(sender);
        message.setContent(content);
        message.setTimestamp(new Timestamp(System.currentTimeMillis()));
        message.setRead(false);
        
        return messageRepository.save(message);
    }

    @Override
    public List<Message> getMessagesByChatRoom(ChatRoom chatRoom) {
        return messageRepository.findByChatRoomOrderByTimestampAsc(chatRoom);
    }

    @Override
    @Transactional
    public void markMessagesAsRead(ChatRoom chatRoom, User user) {
        messageRepository.markMessagesAsRead(chatRoom.getId(), user.getId());
    }

    @Override
    public Long getUnreadMessageCount(User user) {
        return chatRoomRepository.countUnreadMessagesByUserId(user.getId());
    }

    @Override
    public Long getUnreadMessageCountByChatRoom(Long chatRoomId, Long userId) {
        return messageRepository.countUnreadMessagesByChatRoomAndUser(chatRoomId, userId);
    }
} 