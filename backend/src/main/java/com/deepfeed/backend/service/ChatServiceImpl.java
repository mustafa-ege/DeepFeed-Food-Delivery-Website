package com.deepfeed.backend.service;

import com.deepfeed.backend.model.ChatRoom;
import com.deepfeed.backend.model.Message;
import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.repository.ChatRoomRepository;
import com.deepfeed.backend.repository.MessageRepository;
import com.deepfeed.backend.repository.UserRepository;
import com.deepfeed.backend.repository.MessageReadRepository;
import com.deepfeed.backend.model.MessageRead;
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
    private final MessageReadRepository messageReadRepository;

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
        List<Message> messages = messageRepository.findByChatRoomOrderByTimestampAsc(chatRoom);
        Timestamp now = new Timestamp(System.currentTimeMillis());
        for (Message message : messages) {
            if (!message.getSender().getId().equals(user.getId())) {
                boolean alreadyRead = messageReadRepository.findByMessageAndUser(message, user).isPresent();
                if (!alreadyRead) {
                    MessageRead mr = new MessageRead();
                    mr.setMessage(message);
                    mr.setUser(user);
                    mr.setReadAt(now);
                    messageReadRepository.save(mr);
                }
            }
        }
    }

    @Override
    public Long getUnreadMessageCount(User user) {
        List<ChatRoom> chatRooms = chatRoomRepository.findByParticipantId(user.getId());
        long total = 0;
        for (ChatRoom chatRoom : chatRooms) {
            List<Message> messages = messageRepository.findByChatRoomOrderByTimestampAsc(chatRoom);
            for (Message message : messages) {
                if (!message.getSender().getId().equals(user.getId())) {
                    boolean alreadyRead = messageReadRepository.findByMessageAndUser(message, user).isPresent();
                    if (!alreadyRead) {
                        total++;
                    }
                }
            }
        }
        return total;
    }

    @Override
    public Long getUnreadMessageCountByChatRoom(Long chatRoomId, Long userId) {
        ChatRoom chatRoom = chatRoomRepository.findById(chatRoomId)
                .orElseThrow(() -> new EntityNotFoundException("Chat room not found for id: " + chatRoomId));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found for id: " + userId));
        List<Message> messages = messageRepository.findByChatRoomOrderByTimestampAsc(chatRoom);
        long count = 0;
        for (Message message : messages) {
            if (!message.getSender().getId().equals(userId)) {
                boolean alreadyRead = messageReadRepository.findByMessageAndUser(message, user).isPresent();
                if (!alreadyRead) {
                    count++;
                }
            }
        }
        return count;
    }

    @Override
    public ChatRoom getChatRoomById(Long chatRoomId) {
        return chatRoomRepository.findById(chatRoomId)
                .orElseThrow(() -> new EntityNotFoundException("Chat room not found for id: " + chatRoomId));
    }

    @Override
    @Transactional
    public ChatRoom createDirectChatRoom(User user1, User user2) {
        // Check if chat room already exists between these users (order is null)
        return chatRoomRepository.findDirectChatRoomBetweenUsers(user1.getId(), user2.getId())
                .orElseGet(() -> {
                    ChatRoom chatRoom = new ChatRoom();
                    chatRoom.setOrder(null);
                    chatRoom.setCreatedAt(new Timestamp(System.currentTimeMillis()));
                    Set<User> participants = new HashSet<>();
                    participants.add(user1);
                    participants.add(user2);
                    chatRoom.setParticipants(participants);
                    return chatRoomRepository.save(chatRoom);
                });
    }

    @Override
    public ChatRoom getDirectChatRoom(User user1, User user2) {
        return chatRoomRepository.findDirectChatRoomBetweenUsers(user1.getId(), user2.getId())
                .orElseThrow(() -> new EntityNotFoundException("Direct chat room not found between users: " + user1.getId() + " and " + user2.getId()));
    }
} 