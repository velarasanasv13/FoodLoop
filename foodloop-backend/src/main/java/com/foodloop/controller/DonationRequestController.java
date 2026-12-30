package com.foodloop.controller;

import com.foodloop.dto.request.DonationRequestCreateDto;
import com.foodloop.dto.response.DonationRequestResponse;
import com.foodloop.security.CustomUserDetails;
import com.foodloop.service.DonationRequestService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/requests")
public class DonationRequestController {

    private final DonationRequestService requestService;

    public DonationRequestController(DonationRequestService requestService) {
        this.requestService = requestService;
    }

    @PostMapping
    @PreAuthorize("hasRole('NGO')")
    public ResponseEntity<DonationRequestResponse> create(
        @AuthenticationPrincipal CustomUserDetails principal,
        @Valid @RequestBody DonationRequestCreateDto dto
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(requestService.createRequest(principal.getId(), dto));
    }

    @GetMapping("/my-requests")
    public ResponseEntity<List<DonationRequestResponse>> getMyRequests(
        @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(requestService.getMyRequests(principal.getId(), principal.getRole()));
    }

    @GetMapping("/donation/{donationId}")
    @PreAuthorize("hasAnyRole('DONOR','ADMIN')")
    public ResponseEntity<List<DonationRequestResponse>> getByDonation(
        @PathVariable Long donationId,
        @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(requestService.getForDonation(donationId, principal.getId(), principal.getRole()));
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasAnyRole('DONOR','ADMIN')")
    public ResponseEntity<DonationRequestResponse> approve(
        @PathVariable Long id,
        @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(requestService.approveRequest(id, principal.getId(), principal.getRole()));
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAnyRole('DONOR','ADMIN')")
    public ResponseEntity<DonationRequestResponse> reject(
        @PathVariable Long id,
        @AuthenticationPrincipal CustomUserDetails principal,
        @RequestBody(required = false) Map<String, String> body
    ) {
        String reason = body != null ? body.getOrDefault("reason", null) : null;
        return ResponseEntity.ok(requestService.rejectRequest(id, principal.getId(), principal.getRole(), reason));
    }

    @PutMapping("/{id}/cancel")
    @PreAuthorize("hasAnyRole('NGO','ADMIN')")
    public ResponseEntity<DonationRequestResponse> cancel(
        @PathVariable Long id,
        @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(requestService.cancelRequest(id, principal.getId(), principal.getRole()));
    }
}
