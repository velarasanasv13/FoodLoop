package com.foodloop.controller;

import com.foodloop.dto.request.NgoVerificationDecisionRequest;
import com.foodloop.dto.request.UserStatusUpdateRequest;
import com.foodloop.dto.response.DeliveryResponse;
import com.foodloop.dto.response.DonationRequestResponse;
import com.foodloop.dto.response.UserResponse;
import com.foodloop.enums.Role;
import com.foodloop.security.CustomUserDetails;
import com.foodloop.service.AdminService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> getDashboard() {
        return ResponseEntity.ok(adminService.getDashboard());
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserResponse>> getUsers(@RequestParam(required = false) Role role) {
        return ResponseEntity.ok(adminService.getUsers(role));
    }

    @PutMapping("/users/{id}/status")
    public ResponseEntity<UserResponse> updateUserStatus(
        @PathVariable Long id,
        @Valid @RequestBody UserStatusUpdateRequest request,
        @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(adminService.updateUserStatus(id, request.getStatus(), principal.getId()));
    }

    @GetMapping("/ngos/pending-verifications")
    public ResponseEntity<List<UserResponse>> getPendingNgos() {
        return ResponseEntity.ok(adminService.getPendingNgos());
    }

    @PutMapping("/ngos/{id}/verify")
    public ResponseEntity<UserResponse> verifyNgo(
        @PathVariable Long id,
        @RequestBody(required = false) NgoVerificationDecisionRequest request,
        @AuthenticationPrincipal CustomUserDetails principal
    ) {
        boolean approved = request == null || request.resolveApproved();
        String remarks = request != null ? request.getRemarks() : null;
        return ResponseEntity.ok(adminService.verifyNgo(id, approved, remarks, principal.getId()));
    }

    @GetMapping("/requests")
    public ResponseEntity<List<DonationRequestResponse>> getAllRequests() {
        return ResponseEntity.ok(adminService.getAllRequests());
    }

    @GetMapping("/deliveries")
    public ResponseEntity<List<DeliveryResponse>> getAllDeliveries() {
        return ResponseEntity.ok(adminService.getAllDeliveries());
    }

    @GetMapping("/reports")
    public ResponseEntity<Map<String, Object>> getReports() {
        return ResponseEntity.ok(adminService.getReports());
    }
}
