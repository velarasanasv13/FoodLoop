package com.foodloop.controller;

import com.foodloop.dto.request.DeliveryStatusUpdateRequest;
import com.foodloop.dto.response.DeliveryResponse;
import com.foodloop.security.CustomUserDetails;
import com.foodloop.service.DeliveryService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/deliveries")
public class DeliveryController {

    private final DeliveryService deliveryService;

    public DeliveryController(DeliveryService deliveryService) {
        this.deliveryService = deliveryService;
    }

    @GetMapping("/available")
    @PreAuthorize("hasAnyRole('VOLUNTEER','ADMIN')")
    public ResponseEntity<List<DeliveryResponse>> getAvailable() {
        return ResponseEntity.ok(deliveryService.getAvailableTasks());
    }

    @GetMapping("/my-deliveries")
    public ResponseEntity<List<DeliveryResponse>> getMyDeliveries(
        @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(deliveryService.getMyDeliveries(principal.getId(), principal.getRole()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<DeliveryResponse> getById(
        @PathVariable Long id,
        @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(deliveryService.getById(id, principal.getId(), principal.getRole()));
    }

    @PostMapping("/{id}/accept")
    @PreAuthorize("hasRole('VOLUNTEER')")
    public ResponseEntity<DeliveryResponse> accept(
        @PathVariable Long id,
        @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(deliveryService.acceptTask(id, principal.getId()));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('VOLUNTEER','ADMIN')")
    public ResponseEntity<DeliveryResponse> updateStatus(
        @PathVariable Long id,
        @AuthenticationPrincipal CustomUserDetails principal,
        @Valid @RequestBody DeliveryStatusUpdateRequest request
    ) {
        return ResponseEntity.ok(deliveryService.updateStatus(
            id, principal.getId(), principal.getRole(), request.getStatus(), request.getNotes()
        ));
    }

    @PostMapping("/{id}/confirm-receipt")
    @PreAuthorize("hasAnyRole('NGO','ADMIN')")
    public ResponseEntity<DeliveryResponse> confirmReceipt(
        @PathVariable Long id,
        @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(deliveryService.confirmReceipt(id, principal.getId(), principal.getRole()));
    }
}
