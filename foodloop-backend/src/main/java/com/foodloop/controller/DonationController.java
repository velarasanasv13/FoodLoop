package com.foodloop.controller;

import com.foodloop.dto.request.DonationCreateRequest;
import com.foodloop.dto.response.DonationRequestResponse;
import com.foodloop.dto.response.DonationResponse;
import com.foodloop.enums.DonationStatus;
import com.foodloop.enums.FoodCategory;
import com.foodloop.security.CustomUserDetails;
import com.foodloop.service.DonationRequestService;
import com.foodloop.service.DonationService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/donations")
public class DonationController {

    private final DonationService donationService;
    private final DonationRequestService requestService;

    public DonationController(DonationService donationService, DonationRequestService requestService) {
        this.donationService = donationService;
        this.requestService = requestService;
    }

    @PostMapping(consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<DonationResponse> createJson(
        @AuthenticationPrincipal CustomUserDetails principal,
        @Valid @RequestBody DonationCreateRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(donationService.create(principal.getId(), request, null));
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<DonationResponse> createMultipart(
        @AuthenticationPrincipal CustomUserDetails principal,
        @Valid @RequestPart("donation") DonationCreateRequest request,
        @RequestPart(value = "image", required = false) MultipartFile image
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(donationService.create(principal.getId(), request, image));
    }

    @GetMapping
    public ResponseEntity<Page<DonationResponse>> search(
        @RequestParam(required = false) FoodCategory category,
        @RequestParam(required = false) DonationStatus status,
        @RequestParam(required = false) String city,
        @RequestParam(required = false) String search,
        @RequestParam(defaultValue = "false") boolean onlySafe,
        @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "20") int size,
        @RequestParam(defaultValue = "createdAt") String sortBy,
        @RequestParam(defaultValue = "desc") String direction
    ) {
        Sort sort = "asc".equalsIgnoreCase(direction) ? Sort.by(sortBy).ascending() : Sort.by(sortBy).descending();
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.min(100, Math.max(1, size)), sort);
        return ResponseEntity.ok(donationService.search(category, status, city, search, onlySafe, pageable));
    }

    @GetMapping("/my-donations")
    @PreAuthorize("hasRole('DONOR')")
    public ResponseEntity<List<DonationResponse>> getMyDonations(
        @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(donationService.getMyDonations(principal.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<DonationResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(donationService.getById(id));
    }

    @GetMapping("/{donationId}/requests")
    @PreAuthorize("hasAnyRole('DONOR','ADMIN')")
    public ResponseEntity<List<DonationRequestResponse>> getRequestsForDonation(
        @PathVariable Long donationId,
        @AuthenticationPrincipal CustomUserDetails principal
    ) {
        return ResponseEntity.ok(requestService.getForDonation(donationId, principal.getId(), principal.getRole()));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.APPLICATION_JSON_VALUE)
    @PreAuthorize("hasAnyRole('DONOR','ADMIN')")
    public ResponseEntity<DonationResponse> updateJson(
        @PathVariable Long id,
        @AuthenticationPrincipal CustomUserDetails principal,
        @Valid @RequestBody DonationCreateRequest request
    ) {
        return ResponseEntity.ok(donationService.update(id, principal.getId(), principal.getRole(), request, null));
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('DONOR','ADMIN')")
    public ResponseEntity<DonationResponse> updateMultipart(
        @PathVariable Long id,
        @AuthenticationPrincipal CustomUserDetails principal,
        @Valid @RequestPart("donation") DonationCreateRequest request,
        @RequestPart(value = "image", required = false) MultipartFile image
    ) {
        return ResponseEntity.ok(donationService.update(id, principal.getId(), principal.getRole(), request, image));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('DONOR','ADMIN')")
    public ResponseEntity<Void> delete(
        @PathVariable Long id,
        @AuthenticationPrincipal CustomUserDetails principal
    ) {
        donationService.delete(id, principal.getId(), principal.getRole());
        return ResponseEntity.noContent().build();
    }
}
