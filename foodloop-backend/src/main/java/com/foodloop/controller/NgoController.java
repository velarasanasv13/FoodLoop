package com.foodloop.controller;

import com.foodloop.dto.request.NgoProfileUpdateRequest;
import com.foodloop.dto.response.UserResponse;
import com.foodloop.security.CustomUserDetails;
import com.foodloop.service.NgoService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ngos")
@PreAuthorize("hasRole('NGO')")
public class NgoController {

    private final NgoService ngoService;

    public NgoController(NgoService ngoService) {
        this.ngoService = ngoService;
    }

    @GetMapping("/profile")
    public ResponseEntity<UserResponse> getProfile(@AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(ngoService.getProfile(principal.getId()));
    }

    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateProfile(
        @AuthenticationPrincipal CustomUserDetails principal,
        @Valid @RequestBody NgoProfileUpdateRequest request
    ) {
        return ResponseEntity.ok(ngoService.updateProfile(principal.getId(), request));
    }
}
