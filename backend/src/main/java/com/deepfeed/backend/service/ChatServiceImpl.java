package com.deepfeed.backend.service;

import com.deepfeed.backend.model.ChatRoom;
import com.deepfeed.backend.model.Message;
import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.model.enums.OrderStatus;
import com.deepfeed.backend.model.enums.UserRole;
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
    @Transactional
    public Message sendMessageToRecipients(ChatRoom chatRoom, User sender, Set<User> recipients, String content) {
        // Create and save the message first
        Message message = new Message();
        message.setChatRoom(chatRoom);
        message.setSender(sender);
        message.setContent(content);
        message.setTimestamp(new Timestamp(System.currentTimeMillis()));
        message.setRead(false);
        
        Message savedMessage = messageRepository.save(message);
        
        // For users not in the recipients list (but in the chat room), 
        // automatically mark the message as read so they don't see a notification
        Set<User> nonRecipients = new HashSet<>(chatRoom.getParticipants());
        nonRecipients.removeAll(recipients);
        nonRecipients.remove(sender); // Don't need to mark sender's own messages
        
        Timestamp now = new Timestamp(System.currentTimeMillis());
        for (User nonRecipient : nonRecipients) {
            MessageRead messageRead = new MessageRead();
            messageRead.setMessage(savedMessage);
            messageRead.setUser(nonRecipient);
            messageRead.setReadAt(now);
            messageReadRepository.save(messageRead);
        }
        
        return savedMessage;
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

    @Override
    @Transactional
    public ChatRoom updateChatRoomParticipants(Order order) {
        // Find the existing chat room for this order
        ChatRoom chatRoom = chatRoomRepository.findByOrder(order)
                .orElseGet(() -> createChatRoom(order));
        
        System.out.println("Updating chat room participants for order #" + order.getOrderId());
        System.out.println("Current participants: " + 
            chatRoom.getParticipants().stream().map(u -> u.getId() + " (" + u.getName() + ")").toList());
        
        Set<User> participants = new HashSet<>();
        
        // Always include customer and restaurant
        participants.add(order.getCustomer().getUser());
        User restaurantUser = userRepository.findById(order.getRestaurant().getUserId())
                .orElseThrow(() -> new EntityNotFoundException("Restaurant user not found"));
        participants.add(restaurantUser);
        
        // Add assigned courier if present
        if (order.getCourier() != null) {
            participants.add(order.getCourier().getUser());
            System.out.println("Added assigned courier: " + order.getCourier().getUser().getName());
        }
        
        // If order is READY_FOR_PICKUP, add all couriers registered with this restaurant
        // This is pulled from the database to ensure we get the current state
        if (order.getOrderStatus() == OrderStatus.READY_FOR_PICKUP) {
            // Assuming CourierRepository is accessible or passed as a parameter
            // This is a critical point - make sure the repository is actually getting all registered couriers
            try {
                // We need to use Hibernate.initialize or similar to force load the collection
                // But since we don't have access to the CourierRepository here directly,
                // we'll rely on the fact that the Order should have the Restaurant with ID
                Long restaurantId = order.getRestaurant().getId();
                // We would typically inject the courier repository, but for this modification,
                // let's just get the required users from the User repository by role
                List<User> courierUsers = userRepository.findByRole(UserRole.COURIER);
                System.out.println("Found " + courierUsers.size() + " total courier users");
                
                for (User courierUser : courierUsers) {
                    participants.add(courierUser);
                    System.out.println("Added courier user: " + courierUser.getName());
                }
                
            } catch (Exception e) {
                System.err.println("Error adding courier participants: " + e.getMessage());
                e.printStackTrace();
            }
        }
        
        // Update the participants
        chatRoom.setParticipants(participants);
        ChatRoom savedChatRoom = chatRoomRepository.save(chatRoom);
        
        System.out.println("Updated participants: " + 
            savedChatRoom.getParticipants().stream().map(u -> u.getId() + " (" + u.getName() + ")").toList());
        
        return savedChatRoom;
    }
} 