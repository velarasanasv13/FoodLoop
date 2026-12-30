package com.foodloop.controller;

import com.foodloop.dto.response.NotificationResponse;
import com.foodloop.security.CustomUserDetails;
import com.foodloop.service.NotificationService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ResponseEntity<List<NotificationResponse>> getMyNotifications(
        @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(notificationService.getForUser(principal.getId()));
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<NotificationResponse> markAsRead(
        @PathVariable Long id,
        @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(notificationService.markAsRead(id, principal.getId()));
    }
}
