package com.foodloop.service;

import com.foodloop.dto.request.DonationCreateRequest;
import com.foodloop.dto.response.DonationResponse;
import com.foodloop.entity.Donation;
import com.foodloop.entity.User;
import com.foodloop.enums.DonationStatus;
import com.foodloop.enums.FoodCategory;
import com.foodloop.enums.RequestStatus;
import com.foodloop.enums.Role;
import com.foodloop.exception.BusinessException;
import com.foodloop.exception.ResourceNotFoundException;
import com.foodloop.exception.UnauthorizedException;
import com.foodloop.repository.DonationRepository;
import com.foodloop.repository.DonationRequestRepository;
import com.foodloop.repository.UserRepository;
import com.foodloop.util.EntityMapper;
import com.foodloop.util.FileStorageUtil;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
public class DonationService {

    private final DonationRepository donationRepository;
    private final DonationRequestRepository requestRepository;
    private final UserRepository userRepository;
    private final FileStorageUtil fileStorageUtil;
    private final AuditLogService auditLogService;

    public DonationService(
        DonationRepository donationRepository,
        DonationRequestRepository requestRepository,
        UserRepository userRepository,
        FileStorageUtil fileStorageUtil,
        AuditLogService auditLogService
    ) {
        this.donationRepository = donationRepository;
        this.requestRepository = requestRepository;
        this.userRepository = userRepository;
        this.fileStorageUtil = fileStorageUtil;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public DonationResponse create(Long donorId, DonationCreateRequest req, MultipartFile image) {
        validateSafetyDates(req.getPreparationDateTime(), req.getSafeUntil());
        User donor = userRepository.findById(donorId)
            .orElseThrow(() -> new ResourceNotFoundException("Donor account not found."));

        Donation d = new Donation();
        d.setDonor(donor);
        applyFields(d, req);
        d.setRemainingQuantity(req.getQuantity());
        d.setStatus(DonationStatus.AVAILABLE);

        if (image != null && !image.isEmpty()) {
            d.setImageUrl(fileStorageUtil.storeValidatedImage(image));
        }

        Donation saved = donationRepository.save(d);
        auditLogService.log(donor, "DONATION_CREATED", "Donation", saved.getId(), saved.getFoodName());
        return EntityMapper.toDonationResponse(saved);
    }

    @Transactional(readOnly = true)
    public Page<DonationResponse> search(
        FoodCategory category,
        DonationStatus status,
        String city,
        String search,
        boolean onlySafe,
        Pageable pageable
    ) {
        return donationRepository.searchDonations(
            category,
            status,
            blankToNull(city),
            blankToNull(search),
            onlySafe,
            LocalDateTime.now(),
            pageable
        ).map(EntityMapper::toDonationResponse);
    }

    @Transactional(readOnly = true)
    public DonationResponse getById(Long id) {
        Donation d = donationRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Donation not found with id: " + id));
        return EntityMapper.toDonationResponse(d);
    }

    @Transactional(readOnly = true)
    public List<DonationResponse> getMyDonations(Long donorId) {
        return donationRepository.findByDonorIdOrderByCreatedAtDesc(donorId)
            .stream()
            .map(EntityMapper::toDonationResponse)
            .toList();
    }

    @Transactional
    public DonationResponse update(Long id, Long actorId, Role actorRole, DonationCreateRequest req, MultipartFile image) {
        validateSafetyDates(req.getPreparationDateTime(), req.getSafeUntil());
        Donation d = donationRepository.findByIdForUpdate(id)
            .orElseThrow(() -> new ResourceNotFoundException("Donation not found with id: " + id));

        assertOwnershipOrAdmin(d, actorId, actorRole);

        BigDecimal allocated = d.getQuantity().subtract(d.getRemainingQuantity());
        if (req.getQuantity().compareTo(allocated) < 0) {
            throw new BusinessException("Updated quantity cannot be less than already allocated quantity (" + allocated + ").", HttpStatus.CONFLICT);
        }

        applyFields(d, req);
        d.setRemainingQuantity(req.getQuantity().subtract(allocated));

        if (d.getRemainingQuantity().compareTo(BigDecimal.ZERO) == 0) {
            d.setStatus(DonationStatus.RESERVED);
        } else if (d.getStatus() == DonationStatus.RESERVED) {
            d.setStatus(DonationStatus.AVAILABLE);
        }

        if (image != null && !image.isEmpty()) {
            d.setImageUrl(fileStorageUtil.storeValidatedImage(image));
        }

        Donation saved = donationRepository.save(d);
        auditLogService.log(d.getDonor(), "DONATION_UPDATED", "Donation", saved.getId(), saved.getFoodName());
        return EntityMapper.toDonationResponse(saved);
    }

    @Transactional
    public void delete(Long id, Long actorId, Role actorRole) {
        Donation d = donationRepository.findByIdForUpdate(id)
            .orElseThrow(() -> new ResourceNotFoundException("Donation not found with id: " + id));
        assertOwnershipOrAdmin(d, actorId, actorRole);

        boolean hasActiveApproved = requestRepository.existsByDonationIdAndStatusIn(
            id, List.of(RequestStatus.APPROVED, RequestStatus.ASSIGNED)
        );
        if (hasActiveApproved) {
            throw new BusinessException("Cannot delete a donation with active approved or assigned deliveries.", HttpStatus.CONFLICT);
        }

        donationRepository.delete(d);
        auditLogService.log(d.getDonor(), "DONATION_DELETED", "Donation", id, d.getFoodName());
    }

    private void validateSafetyDates(LocalDateTime prep, LocalDateTime safeUntil) {
        if (!safeUntil.isAfter(prep)) {
            throw new BusinessException("Safe-use deadline must be after the preparation date and time.");
        }
        if (!safeUntil.isAfter(LocalDateTime.now())) {
            throw new BusinessException("Expired or unsafe food donations cannot be listed.");
        }
    }

    private void applyFields(Donation d, DonationCreateRequest req) {
        d.setFoodName(req.getFoodName().trim());
        d.setCategory(req.getCategory());
        d.setDescription(req.getDescription().trim());
        d.setQuantity(req.getQuantity());
        d.setQuantityUnit(req.getQuantityUnit().trim());
        d.setPreparationDateTime(req.getPreparationDateTime());
        d.setSafeUntil(req.getSafeUntil());
        d.setPickupAddress(req.getPickupAddress().trim());
        d.setCity(req.getCity().trim());
        d.setContactInformation(req.getContactInformation().trim());
        d.setSpecialInstructions(req.getSpecialInstructions());
    }

    private void assertOwnershipOrAdmin(Donation d, Long actorId, Role actorRole) {
        if (actorRole != Role.ADMIN && !d.getDonor().getId().equals(actorId)) {
            throw new UnauthorizedException("You can only modify your own donations.");
        }
    }

    private String blankToNull(String val) {
        return (val == null || val.isBlank()) ? null : val.trim();
    }
}
