package com.deepfeed.backend.service;

import com.deepfeed.backend.model.ChatRoom;
import com.deepfeed.backend.model.Message;
import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.User;

import java.util.List;

public interface ChatService {
    
    ChatRoom createChatRoom(Order order);
    
    ChatRoom getChatRoomByOrder(Order order);
    
    List<ChatRoom> getChatRoomsByUser(User user);
    
    Message sendMessage(ChatRoom chatRoom, User sender, String content);
    
    List<Message> getMessagesByChatRoom(ChatRoom chatRoom);
    
    void markMessagesAsRead(ChatRoom chatRoom, User user);
    
    Long getUnreadMessageCount(User user);

    Long getUnreadMessageCountByChatRoom(Long chatRoomId, Long userId);

    ChatRoom getChatRoomById(Long chatRoomId);

    ChatRoom createDirectChatRoom(User user1, User user2);
    ChatRoom getDirectChatRoom(User user1, User user2);
} 