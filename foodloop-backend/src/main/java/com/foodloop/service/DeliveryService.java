package com.foodloop.service;

import com.foodloop.dto.response.DeliveryResponse;
import com.foodloop.entity.Delivery;
import com.foodloop.entity.Donation;
import com.foodloop.entity.DonationRequest;
import com.foodloop.entity.User;
import com.foodloop.enums.DeliveryStatus;
import com.foodloop.enums.DonationStatus;
import com.foodloop.enums.NotificationType;
import com.foodloop.enums.RequestStatus;
import com.foodloop.enums.Role;
import com.foodloop.exception.BusinessException;
import com.foodloop.exception.ResourceNotFoundException;
import com.foodloop.exception.UnauthorizedException;
import com.foodloop.repository.DeliveryRepository;
import com.foodloop.repository.DonationRepository;
import com.foodloop.repository.DonationRequestRepository;
import com.foodloop.repository.UserRepository;
import com.foodloop.util.EntityMapper;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DeliveryService {

    private final DeliveryRepository deliveryRepository;
    private final DonationRequestRepository requestRepository;
    private final DonationRepository donationRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public DeliveryService(
        DeliveryRepository deliveryRepository,
        DonationRequestRepository requestRepository,
        DonationRepository donationRepository,
        UserRepository userRepository,
        NotificationService notificationService,
        AuditLogService auditLogService
    ) {
        this.deliveryRepository = deliveryRepository;
        this.requestRepository = requestRepository;
        this.donationRepository = donationRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public List<DeliveryResponse> getAvailableTasks() {
        return deliveryRepository.findByVolunteerIsNullAndStatusOrderByAssignedAtDesc(DeliveryStatus.ASSIGNED)
            .stream()
            .map(EntityMapper::toDeliveryResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<DeliveryResponse> getMyDeliveries(Long userId, Role role) {
        if (role == Role.VOLUNTEER) {
            return deliveryRepository.findByVolunteerIdOrderByAssignedAtDesc(userId)
                .stream()
                .map(EntityMapper::toDeliveryResponse)
                .toList();
        }
        return deliveryRepository.findAll().stream()
            .map(EntityMapper::toDeliveryResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public DeliveryResponse getById(Long id, Long actorId, Role actorRole) {
        Delivery del = deliveryRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Delivery not found."));
        boolean isOwnerVolunteer = del.getVolunteer() != null && del.getVolunteer().getId().equals(actorId);
        boolean isOpenForVolunteer = actorRole == Role.VOLUNTEER && del.getVolunteer() == null;
        boolean isDonor = del.getDonationRequest().getDonation().getDonor().getId().equals(actorId);
        boolean isNgo = del.getDonationRequest().getNgo().getId().equals(actorId);

        if (actorRole != Role.ADMIN && !isOwnerVolunteer && !isOpenForVolunteer && !isDonor && !isNgo) {
            throw new UnauthorizedException("You are not authorized to view this delivery.");
        }
        return EntityMapper.toDeliveryResponse(del);
    }

    @Transactional
    public DeliveryResponse acceptTask(Long deliveryId, Long volunteerId) {
        Delivery del = deliveryRepository.findById(deliveryId)
            .orElseThrow(() -> new ResourceNotFoundException("Delivery task not found."));
        if (del.getVolunteer() != null && !del.getVolunteer().getId().equals(volunteerId)) {
            throw new BusinessException("This delivery task has already been claimed by another volunteer.", HttpStatus.CONFLICT);
        }
        User volunteer = userRepository.findById(volunteerId)
            .orElseThrow(() -> new ResourceNotFoundException("Volunteer not found."));

        del.setVolunteer(volunteer);
        del.setStatus(DeliveryStatus.ACCEPTED);

        DonationRequest req = del.getDonationRequest();
        req.setStatus(RequestStatus.ASSIGNED);
        requestRepository.save(req);

        Delivery saved = deliveryRepository.save(del);

        notificationService.notify(
            req.getNgo(),
            "Volunteer assigned",
            volunteer.getFullName() + " accepted the pickup for " + req.getDonation().getFoodName() + ".",
            NotificationType.DELIVERY_ASSIGNED
        );
        notificationService.notify(
            req.getDonation().getDonor(),
            "Volunteer on the way",
            volunteer.getFullName() + " accepted pickup of " + req.getDonation().getFoodName() + ".",
            NotificationType.DELIVERY_ASSIGNED
        );
        auditLogService.log(volunteer, "DELIVERY_ACCEPTED", "Delivery", saved.getId(), "Volunteer claimed task");
        return EntityMapper.toDeliveryResponse(saved);
    }

    @Transactional
    public DeliveryResponse updateStatus(Long deliveryId, Long actorId, Role actorRole, DeliveryStatus nextStatus, String notes) {
        Delivery del = deliveryRepository.findById(deliveryId)
            .orElseThrow(() -> new ResourceNotFoundException("Delivery not found."));

        // If volunteer claims an unassigned task directly via status -> ACCEPTED
        if (del.getVolunteer() == null && actorRole == Role.VOLUNTEER && nextStatus == DeliveryStatus.ACCEPTED) {
            return acceptTask(deliveryId, actorId);
        }

        if (actorRole != Role.ADMIN) {
            if (del.getVolunteer() == null || !del.getVolunteer().getId().equals(actorId)) {
                throw new UnauthorizedException("Only the assigned volunteer or an admin can update this delivery status.");
            }
        }

        if (!del.getStatus().canTransitionTo(nextStatus)) {
            throw new BusinessException(
                "Invalid status transition from " + del.getStatus() + " to " + nextStatus + ".",
                HttpStatus.CONFLICT
            );
        }

        del.setStatus(nextStatus);
        if (notes != null && !notes.isBlank()) {
            del.setNotes(notes.trim());
        }
        if (nextStatus == DeliveryStatus.PICKED_UP) {
            del.setPickedUpAt(Instant.now());
        } else if (nextStatus == DeliveryStatus.DELIVERED) {
            del.setDeliveredAt(Instant.now());
            DonationRequest req = del.getDonationRequest();
            req.setStatus(RequestStatus.DELIVERED);
            requestRepository.save(req);

            Donation d = req.getDonation();
            if (d.getRemainingQuantity().compareTo(BigDecimal.ZERO) == 0) {
                d.setStatus(DonationStatus.COMPLETED);
                donationRepository.save(d);
            }
        }

        Delivery saved = deliveryRepository.save(del);

        DonationRequest req = saved.getDonationRequest();
        notificationService.notify(
            req.getNgo(),
            "Delivery status updated",
            req.getDonation().getFoodName() + " is now " + nextStatus + ".",
            NotificationType.DELIVERY_UPDATED
        );
        notificationService.notify(
            req.getDonation().getDonor(),
            "Delivery update",
            req.getDonation().getFoodName() + " delivery status: " + nextStatus + ".",
            NotificationType.DELIVERY_UPDATED
        );
        auditLogService.log(del.getVolunteer(), "DELIVERY_STATUS_" + nextStatus, "Delivery", saved.getId(), notes);
        return EntityMapper.toDeliveryResponse(saved);
    }

    @Transactional
    public DeliveryResponse confirmReceipt(Long deliveryId, Long ngoUserId, Role actorRole) {
        Delivery del = deliveryRepository.findById(deliveryId)
            .orElseThrow(() -> new ResourceNotFoundException("Delivery not found."));
        if (actorRole != Role.ADMIN && !del.getDonationRequest().getNgo().getId().equals(ngoUserId)) {
            throw new UnauthorizedException("Only the receiving NGO can confirm receipt.");
        }
        if (del.getStatus() != DeliveryStatus.DELIVERED) {
            throw new BusinessException("Receipt can only be confirmed after delivery is marked DELIVERED.", HttpStatus.CONFLICT);
        }

        del.setReceiptConfirmed(true);
        Delivery saved = deliveryRepository.save(del);

        notificationService.notify(
            del.getDonationRequest().getDonation().getDonor(),
            "Food receipt confirmed",
            "The NGO confirmed receipt of " + del.getDonationRequest().getDonation().getFoodName() + ". Thank you!",
            NotificationType.RECEIPT_CONFIRMED
        );
        return EntityMapper.toDeliveryResponse(saved);
    }
}
