package com.deepfeed.backend.service;

import com.deepfeed.backend.model.ChatRoom;
import com.deepfeed.backend.model.Message;
import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.User;

import java.util.List;
import java.util.Set;

public interface ChatService {
    
    ChatRoom createChatRoom(Order order);
    
    ChatRoom getChatRoomByOrder(Order order);
    
    List<ChatRoom> getChatRoomsByUser(User user);
    
    Message sendMessage(ChatRoom chatRoom, User sender, String content);
    
    /**
     * Sends a message to specific recipients in a chat room
     * @param chatRoom The chat room to send the message to
     * @param sender The user sending the message
     * @param recipients The specific recipients of the message
     * @param content The message content
     * @return The created message
     */
    Message sendMessageToRecipients(ChatRoom chatRoom, User sender, Set<User> recipients, String content);
    
    List<Message> getMessagesByChatRoom(ChatRoom chatRoom);
    
    void markMessagesAsRead(ChatRoom chatRoom, User user);
    
    Long getUnreadMessageCount(User user);

    Long getUnreadMessageCountByChatRoom(Long chatRoomId, Long userId);

    ChatRoom getChatRoomById(Long chatRoomId);

    ChatRoom createDirectChatRoom(User user1, User user2);
    ChatRoom getDirectChatRoom(User user1, User user2);
    
    /**
     * Updates the participants of a chat room based on the order status
     * Used especially when order status changes to READY_FOR_PICKUP to add registered couriers
     * @param order The order to update the chat room for
     * @return The updated chat room
     */
    ChatRoom updateChatRoomParticipants(Order order);
} 