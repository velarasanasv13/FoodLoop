package com.foodloop;

import com.foodloop.dto.request.DonationRequestCreateDto;
import com.foodloop.entity.Donation;
import com.foodloop.entity.DonationRequest;
import com.foodloop.entity.NgoProfile;
import com.foodloop.entity.User;
import com.foodloop.enums.DonationStatus;
import com.foodloop.enums.FoodCategory;
import com.foodloop.enums.RequestStatus;
import com.foodloop.enums.Role;
import com.foodloop.enums.VerificationStatus;
import com.foodloop.exception.BusinessException;
import com.foodloop.exception.UnauthorizedException;
import com.foodloop.repository.DeliveryRepository;
import com.foodloop.repository.DonationRepository;
import com.foodloop.repository.DonationRequestRepository;
import com.foodloop.repository.NgoProfileRepository;
import com.foodloop.repository.UserRepository;
import com.foodloop.service.AuditLogService;
import com.foodloop.service.DonationRequestService;
import com.foodloop.service.NotificationService;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DonationRequestServiceTest {

    @Mock private DonationRequestRepository requestRepository;
    @Mock private DonationRepository donationRepository;
    @Mock private NgoProfileRepository ngoProfileRepository;
    @Mock private DeliveryRepository deliveryRepository;
    @Mock private UserRepository userRepository;
    @Mock private NotificationService notificationService;
    @Mock private AuditLogService auditLogService;

    @InjectMocks
    private DonationRequestService requestService;

    @Test
    void unverifiedNgoCannotRequestFood() {
        NgoProfile profile = new NgoProfile();
        profile.setVerificationStatus(VerificationStatus.PENDING);
        when(ngoProfileRepository.findByUserId(10L)).thenReturn(Optional.of(profile));

        DonationRequestCreateDto dto = new DonationRequestCreateDto();
        dto.setDonationId(1L);
        dto.setRequestedQuantity(BigDecimal.valueOf(5));

        assertThrows(UnauthorizedException.class, () -> requestService.createRequest(10L, dto));
    }

    @Test
    void approveDecrementsRemainingQuantityAndLocksDonation() {
        User donor = new User();
        donor.setId(2L);
        donor.setFullName("Chef Priya");

        User ngo = new User();
        ngo.setId(3L);
        ngo.setFullName("HopePlate");

        Donation donation = new Donation();
        donation.setId(100L);
        donation.setDonor(donor);
        donation.setFoodName("Grain Bowls");
        donation.setCategory(FoodCategory.COOKED_FOOD);
        donation.setQuantity(BigDecimal.valueOf(20));
        donation.setRemainingQuantity(BigDecimal.valueOf(20));
        donation.setQuantityUnit("meals");
        donation.setPickupAddress("42 MG Road");
        donation.setCity("Bengaluru");
        donation.setSafeUntil(LocalDateTime.now().plusHours(6));
        donation.setStatus(DonationStatus.AVAILABLE);

        DonationRequest req = new DonationRequest();
        req.setId(200L);
        req.setDonation(donation);
        req.setNgo(ngo);
        req.setRequestedQuantity(BigDecimal.valueOf(20));
        req.setStatus(RequestStatus.REQUESTED);

        when(requestRepository.findById(200L)).thenReturn(Optional.of(req));
        when(donationRepository.findByIdForUpdate(100L)).thenReturn(Optional.of(donation));
        when(requestRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(ngoProfileRepository.findByUserId(3L)).thenReturn(Optional.empty());

        requestService.approveRequest(200L, 2L, Role.DONOR);

        assertEquals(BigDecimal.ZERO, donation.getRemainingQuantity());
        assertEquals(DonationStatus.RESERVED, donation.getStatus());
        assertEquals(RequestStatus.APPROVED, req.getStatus());
        verify(donationRepository).findByIdForUpdate(100L);
        verify(deliveryRepository).save(any());
    }

    @Test
    void approveRejectsOverAllocation() {
        User donor = new User();
        donor.setId(2L);

        Donation donation = new Donation();
        donation.setId(100L);
        donation.setDonor(donor);
        donation.setRemainingQuantity(BigDecimal.valueOf(5));
        donation.setStatus(DonationStatus.AVAILABLE);

        DonationRequest req = new DonationRequest();
        req.setId(201L);
        req.setDonation(donation);
        req.setRequestedQuantity(BigDecimal.valueOf(10));
        req.setStatus(RequestStatus.REQUESTED);

        when(requestRepository.findById(201L)).thenReturn(Optional.of(req));
        when(donationRepository.findByIdForUpdate(100L)).thenReturn(Optional.of(donation));

        assertThrows(BusinessException.class, () -> requestService.approveRequest(201L, 2L, Role.DONOR));
        verify(deliveryRepository, never()).save(any());
    }
}
