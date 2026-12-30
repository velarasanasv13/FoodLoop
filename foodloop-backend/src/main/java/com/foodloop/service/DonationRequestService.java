package com.foodloop.service;

import com.foodloop.dto.request.DonationRequestCreateDto;
import com.foodloop.dto.response.DonationRequestResponse;
import com.foodloop.entity.Delivery;
import com.foodloop.entity.Donation;
import com.foodloop.entity.DonationRequest;
import com.foodloop.entity.NgoProfile;
import com.foodloop.entity.User;
import com.foodloop.enums.DeliveryStatus;
import com.foodloop.enums.DonationStatus;
import com.foodloop.enums.NotificationType;
import com.foodloop.enums.RequestStatus;
import com.foodloop.enums.Role;
import com.foodloop.enums.VerificationStatus;
import com.foodloop.exception.BusinessException;
import com.foodloop.exception.ResourceNotFoundException;
import com.foodloop.exception.UnauthorizedException;
import com.foodloop.repository.DeliveryRepository;
import com.foodloop.repository.DonationRepository;
import com.foodloop.repository.DonationRequestRepository;
import com.foodloop.repository.NgoProfileRepository;
import com.foodloop.repository.UserRepository;
import com.foodloop.util.EntityMapper;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DonationRequestService {

    private final DonationRequestRepository requestRepository;
    private final DonationRepository donationRepository;
    private final NgoProfileRepository ngoProfileRepository;
    private final DeliveryRepository deliveryRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public DonationRequestService(
        DonationRequestRepository requestRepository,
        DonationRepository donationRepository,
        NgoProfileRepository ngoProfileRepository,
        DeliveryRepository deliveryRepository,
        UserRepository userRepository,
        NotificationService notificationService,
        AuditLogService auditLogService
    ) {
        this.requestRepository = requestRepository;
        this.donationRepository = donationRepository;
        this.ngoProfileRepository = ngoProfileRepository;
        this.deliveryRepository = deliveryRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public DonationRequestResponse createRequest(Long ngoUserId, DonationRequestCreateDto dto) {
        NgoProfile ngoProfile = ngoProfileRepository.findByUserId(ngoUserId)
            .orElseThrow(() -> new UnauthorizedException("Only registered NGOs can request donations."));

        if (ngoProfile.getVerificationStatus() != VerificationStatus.APPROVED) {
            throw new UnauthorizedException("Your NGO must be verified by an admin before requesting food donations.");
        }

        // Pessimistic write lock ensures concurrent NGO requests never see stale availability
        Donation donation = donationRepository.findByIdForUpdate(dto.getDonationId())
            .orElseThrow(() -> new ResourceNotFoundException("Donation not found."));

        if (donation.getStatus() != DonationStatus.AVAILABLE) {
            throw new BusinessException("This donation is not currently available.", HttpStatus.CONFLICT);
        }
        if (!donation.getSafeUntil().isAfter(LocalDateTime.now())) {
            donation.setStatus(DonationStatus.EXPIRED);
            donationRepository.save(donation);
            throw new BusinessException("This donation has passed its safe-use deadline.", HttpStatus.CONFLICT);
        }
        if (dto.getRequestedQuantity().compareTo(donation.getRemainingQuantity()) > 0) {
            throw new BusinessException(
                "Requested quantity exceeds available quantity (" + donation.getRemainingQuantity() + " " + donation.getQuantityUnit() + ").",
                HttpStatus.CONFLICT
            );
        }

        User ngoUser = userRepository.findById(ngoUserId)
            .orElseThrow(() -> new ResourceNotFoundException("NGO user not found."));

        DonationRequest req = new DonationRequest();
        req.setDonation(donation);
        req.setNgo(ngoUser);
        req.setRequestedQuantity(dto.getRequestedQuantity());
        req.setRequestMessage(dto.getRequestMessage());
        req.setStatus(RequestStatus.REQUESTED);

        DonationRequest saved = requestRepository.save(req);

        notificationService.notify(
            donation.getDonor(),
            "New food request received",
            ngoProfile.getOrganizationName() + " requested " + dto.getRequestedQuantity() + " "
                + donation.getQuantityUnit() + " of " + donation.getFoodName() + ".",
            NotificationType.REQUEST_CREATED
        );
        auditLogService.log(ngoUser, "REQUEST_CREATED", "DonationRequest", saved.getId(), "Donation #" + donation.getId());
        return EntityMapper.toRequestResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<DonationRequestResponse> getMyRequests(Long userId, Role role) {
        if (role == Role.NGO) {
            return requestRepository.findByNgoIdOrderByCreatedAtDesc(userId).stream()
                .map(EntityMapper::toRequestResponse).toList();
        }
        if (role == Role.DONOR) {
            return requestRepository.findByDonationDonorIdOrderByCreatedAtDesc(userId).stream()
                .map(EntityMapper::toRequestResponse).toList();
        }
        return requestRepository.findAll().stream()
            .map(EntityMapper::toRequestResponse).toList();
    }

    @Transactional(readOnly = true)
    public List<DonationRequestResponse> getForDonation(Long donationId, Long actorId, Role actorRole) {
        Donation donation = donationRepository.findById(donationId)
            .orElseThrow(() -> new ResourceNotFoundException("Donation not found."));
        if (actorRole != Role.ADMIN && !donation.getDonor().getId().equals(actorId)) {
            throw new UnauthorizedException("You can only view requests for your own donations.");
        }
        return requestRepository.findByDonationIdOrderByCreatedAtDesc(donationId).stream()
            .map(EntityMapper::toRequestResponse).toList();
    }

    /**
     * Approves an NGO request atomically under a PESSIMISTIC_WRITE lock on the parent Donation row.
     * Prevents race conditions and over-allocation when multiple approvals happen concurrently.
     */
    @Transactional
    public DonationRequestResponse approveRequest(Long requestId, Long actorId, Role actorRole) {
        DonationRequest req = requestRepository.findById(requestId)
            .orElseThrow(() -> new ResourceNotFoundException("Donation request not found."));

        // Acquire row-level lock on donation BEFORE checking or decrementing remainingQuantity
        Donation donation = donationRepository.findByIdForUpdate(req.getDonation().getId())
            .orElseThrow(() -> new ResourceNotFoundException("Donation not found."));

        if (actorRole != Role.ADMIN && !donation.getDonor().getId().equals(actorId)) {
            throw new UnauthorizedException("Only the donation owner or an admin can approve this request.");
        }
        if (req.getStatus() != RequestStatus.REQUESTED) {
            throw new BusinessException("Only REQUESTED entries can be approved.", HttpStatus.CONFLICT);
        }
        if (req.getRequestedQuantity().compareTo(donation.getRemainingQuantity()) > 0) {
            throw new BusinessException("Insufficient remaining quantity to approve this request.", HttpStatus.CONFLICT);
        }

        BigDecimal remaining = donation.getRemainingQuantity().subtract(req.getRequestedQuantity());
        donation.setRemainingQuantity(remaining);
        donation.setStatus(remaining.compareTo(BigDecimal.ZERO) == 0 ? DonationStatus.RESERVED : DonationStatus.AVAILABLE);
        donationRepository.save(donation);

        req.setStatus(RequestStatus.APPROVED);
        DonationRequest saved = requestRepository.save(req);

        // Create an open delivery task ready for volunteers to accept
        NgoProfile ngoProfile = ngoProfileRepository.findByUserId(req.getNgo().getId()).orElse(null);
        Delivery delivery = new Delivery();
        delivery.setDonationRequest(saved);
        delivery.setPickupAddress(donation.getPickupAddress() + ", " + donation.getCity());
        delivery.setDeliveryAddress(ngoProfile != null ? ngoProfile.getAddress() : "Verified NGO Address");
        delivery.setStatus(DeliveryStatus.ASSIGNED);
        deliveryRepository.save(delivery);

        notificationService.notify(
            req.getNgo(),
            "Food request approved!",
            "Your request for " + req.getRequestedQuantity() + " " + donation.getQuantityUnit()
                + " of " + donation.getFoodName() + " has been approved. A volunteer delivery task is open.",
            NotificationType.REQUEST_APPROVED
        );
        auditLogService.log(donation.getDonor(), "REQUEST_APPROVED", "DonationRequest", saved.getId(), "Remaining: " + remaining);
        return EntityMapper.toRequestResponse(saved);
    }

    @Transactional
    public DonationRequestResponse rejectRequest(Long requestId, Long actorId, Role actorRole, String reason) {
        DonationRequest req = requestRepository.findById(requestId)
            .orElseThrow(() -> new ResourceNotFoundException("Donation request not found."));
        Donation donation = req.getDonation();

        if (actorRole != Role.ADMIN && !donation.getDonor().getId().equals(actorId)) {
            throw new UnauthorizedException("Only the donation owner or an admin can reject this request.");
        }
        if (req.getStatus() != RequestStatus.REQUESTED) {
            throw new BusinessException("Only REQUESTED entries can be rejected.", HttpStatus.CONFLICT);
        }

        req.setStatus(RequestStatus.REJECTED);
        req.setRejectionReason(reason);
        DonationRequest saved = requestRepository.save(req);

        notificationService.notify(
            req.getNgo(),
            "Food request declined",
            "Your request for " + donation.getFoodName() + " was declined by the donor.",
            NotificationType.REQUEST_REJECTED
        );
        auditLogService.log(donation.getDonor(), "REQUEST_REJECTED", "DonationRequest", saved.getId(), reason);
        return EntityMapper.toRequestResponse(saved);
    }

    @Transactional
    public DonationRequestResponse cancelRequest(Long requestId, Long ngoUserId, Role actorRole) {
        DonationRequest req = requestRepository.findById(requestId)
            .orElseThrow(() -> new ResourceNotFoundException("Donation request not found."));
        if (actorRole != Role.ADMIN && !req.getNgo().getId().equals(ngoUserId)) {
            throw new UnauthorizedException("You can only cancel your own requests.");
        }
        if (req.getStatus() != RequestStatus.REQUESTED && req.getStatus() != RequestStatus.APPROVED) {
            throw new BusinessException("This request can no longer be cancelled.", HttpStatus.CONFLICT);
        }

        // Restore remaining quantity if previously approved
        if (req.getStatus() == RequestStatus.APPROVED) {
            Donation donation = donationRepository.findByIdForUpdate(req.getDonation().getId())
                .orElseThrow(() -> new ResourceNotFoundException("Donation not found."));
            donation.setRemainingQuantity(donation.getRemainingQuantity().add(req.getRequestedQuantity()));
            donation.setStatus(DonationStatus.AVAILABLE);
            donationRepository.save(donation);
        }

        req.setStatus(RequestStatus.CANCELLED);
        DonationRequest saved = requestRepository.save(req);

        notificationService.notify(
            req.getDonation().getDonor(),
            "Request cancelled",
            "An NGO cancelled their request for " + req.getDonation().getFoodName() + ".",
            NotificationType.REQUEST_CANCELLED
        );
        return EntityMapper.toRequestResponse(saved);
    }
}
