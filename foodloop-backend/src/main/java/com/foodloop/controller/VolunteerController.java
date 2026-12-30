package com.foodloop.controller;

import com.foodloop.dto.response.DeliveryResponse;
import com.foodloop.dto.response.UserResponse;
import com.foodloop.security.CustomUserDetails;
import com.foodloop.service.AuthService;
import com.foodloop.service.DeliveryService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/volunteers")
@PreAuthorize("hasRole('VOLUNTEER')")
public class VolunteerController {

    private final DeliveryService deliveryService;
    private final AuthService authService;

    public VolunteerController(DeliveryService deliveryService, AuthService authService) {
        this.deliveryService = deliveryService;
        this.authService = authService;
    }

    @GetMapping("/profile")
    public ResponseEntity<UserResponse> getProfile(@AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(authService.buildUserResponse(principal.getId()));
    }

    @GetMapping("/tasks")
    public ResponseEntity<List<DeliveryResponse>> getAvailableTasks() {
        return ResponseEntity.ok(deliveryService.getAvailableTasks());
    }
}
