package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.ChatRoom;
import com.deepfeed.backend.model.Message;
import com.deepfeed.backend.model.Order;
import com.deepfeed.backend.model.User;
import com.deepfeed.backend.service.ChatService;
import com.deepfeed.backend.service.OrderService;
import com.deepfeed.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;
    private final OrderService orderService;
    private final UserService userService;

    @PostMapping("/rooms/order/{orderId}")
    public ResponseEntity<ChatRoom> createChatRoom(@PathVariable Long orderId) {
        Order order = orderService.getOrderById(orderId);
        return ResponseEntity.ok(chatService.createChatRoom(order));
    }

    @GetMapping("/rooms/order/{orderId}")
    public ResponseEntity<ChatRoom> getChatRoomByOrder(@PathVariable Long orderId) {
        Order order = orderService.getOrderById(orderId);
        return ResponseEntity.ok(chatService.getChatRoomByOrder(order));
    }

    @GetMapping("/rooms/user/{userId}")
    public ResponseEntity<List<ChatRoom>> getChatRoomsByUser(@PathVariable Long userId) {
        User user = userService.getUserById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return ResponseEntity.ok(chatService.getChatRoomsByUser(user));
    }

    @PostMapping("/rooms/{chatRoomId}/messages")
    public ResponseEntity<Message> sendMessage(
            @PathVariable Long chatRoomId,
            @RequestParam Long senderId,
            @RequestParam String content
    ) {
        ChatRoom chatRoom = chatService.getChatRoomById(chatRoomId);
        User sender = userService.getUserById(senderId)
                .orElseThrow(() -> new IllegalArgumentException("Sender not found"));
        return ResponseEntity.ok(chatService.sendMessage(chatRoom, sender, content));
    }

    @GetMapping("/rooms/{chatRoomId}/messages")
    public ResponseEntity<List<Message>> getMessagesByChatRoom(@PathVariable Long chatRoomId) {
        ChatRoom chatRoom = chatService.getChatRoomById(chatRoomId);
        return ResponseEntity.ok(chatService.getMessagesByChatRoom(chatRoom));
    }

    @PostMapping("/rooms/{chatRoomId}/read")
    public ResponseEntity<Void> markMessagesAsRead(
            @PathVariable Long chatRoomId,
            @RequestParam Long userId
    ) {
        ChatRoom chatRoom = chatService.getChatRoomById(chatRoomId);
        User user = userService.getUserById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        chatService.markMessagesAsRead(chatRoom, user);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/unread/count/{userId}")
    public ResponseEntity<Long> getUnreadMessageCount(@PathVariable Long userId) {
        User user = userService.getUserById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return ResponseEntity.ok(chatService.getUnreadMessageCount(user));
    }

    @GetMapping("/rooms/{chatRoomId}/unread/count/{userId}")
    public ResponseEntity<Long> getUnreadMessageCountByChatRoom(
            @PathVariable Long chatRoomId,
            @PathVariable Long userId
    ) {
        User user = userService.getUserById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return ResponseEntity.ok(chatService.getUnreadMessageCountByChatRoom(chatRoomId, userId));
    }

    @PostMapping("/rooms/direct")
    public ResponseEntity<ChatRoom> createDirectChatRoom(@RequestParam Long userId1, @RequestParam Long userId2) {
        User user1 = userService.getUserById(userId1)
                .orElseThrow(() -> new IllegalArgumentException("User 1 not found"));
        User user2 = userService.getUserById(userId2)
                .orElseThrow(() -> new IllegalArgumentException("User 2 not found"));
        return ResponseEntity.ok(chatService.createDirectChatRoom(user1, user2));
    }

    @GetMapping("/rooms/direct")
    public ResponseEntity<ChatRoom> getDirectChatRoom(@RequestParam Long userId1, @RequestParam Long userId2) {
        User user1 = userService.getUserById(userId1)
                .orElseThrow(() -> new IllegalArgumentException("User 1 not found"));
        User user2 = userService.getUserById(userId2)
                .orElseThrow(() -> new IllegalArgumentException("User 2 not found"));
        return ResponseEntity.ok(chatService.getDirectChatRoom(user1, user2));
    }
} 