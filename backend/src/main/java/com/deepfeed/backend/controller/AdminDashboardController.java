package com.deepfeed.backend.controller;

import com.deepfeed.backend.model.User;
import com.deepfeed.backend.service.AdminDashboardService;
import com.deepfeed.backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminDashboardController {

    @Autowired
    private AdminDashboardService dashboardService;
    
    @Autowired
    private UserService userService;

    @GetMapping("/dashboard/stats")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = dashboardService.getDashboardStats();
        return ResponseEntity.ok(stats);
    }
    
    @GetMapping("/users/pending-approval")
    public ResponseEntity<List<User>> getPendingApprovalUsers() {
        List<User> pendingUsers = userService.getPendingApprovalUsers();
        return ResponseEntity.ok(pendingUsers);
    }
    
    @PostMapping("/users/{id}/approve")
    public ResponseEntity<User> approveUser(@PathVariable Long id) {
        User approvedUser = userService.approveUser(id);
        return ResponseEntity.ok(approvedUser);
    }
    
    @PostMapping("/users/{id}/reject")
    public ResponseEntity<User> rejectUser(@PathVariable Long id, @RequestParam String reason) {
        User rejectedUser = userService.rejectUser(id, reason);
        return ResponseEntity.ok(rejectedUser);
    }

    @PostMapping("/users/{id}/request-info")
    public ResponseEntity<User> requestMoreInfo(@PathVariable Long id, @RequestParam String message) {
        User user = userService.requestMoreInfo(id, message);
        return ResponseEntity.ok(user);
    }
} 