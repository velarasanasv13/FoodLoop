package com.foodloop.util;

import com.foodloop.dto.response.DeliveryResponse;
import com.foodloop.dto.response.DonationRequestResponse;
import com.foodloop.dto.response.DonationResponse;
import com.foodloop.dto.response.NotificationResponse;
import com.foodloop.dto.response.UserResponse;
import com.foodloop.entity.Delivery;
import com.foodloop.entity.Donation;
import com.foodloop.entity.DonationRequest;
import com.foodloop.entity.DonorProfile;
import com.foodloop.entity.NgoProfile;
import com.foodloop.entity.Notification;
import com.foodloop.entity.User;
import com.foodloop.entity.VolunteerProfile;
import com.foodloop.enums.Role;
import com.foodloop.enums.VerificationStatus;

public final class EntityMapper {

    private EntityMapper() {}

    public static UserResponse toUserResponse(
        User user,
        DonorProfile donorProfile,
        NgoProfile ngoProfile,
        VolunteerProfile volunteerProfile,
        long completedDeliveries
    ) {
        UserResponse r = new UserResponse();
        r.setId(user.getId());
        r.setFullName(user.getFullName());
        r.setEmail(user.getEmail());
        r.setPhone(user.getPhoneNumber());
        r.setRole(user.getRole());
        r.setStatus(user.getAccountStatus());
        r.setCreatedAt(user.getCreatedAt());
        r.setCompletedDeliveries(completedDeliveries);

        if (user.getRole() == Role.NGO && ngoProfile != null) {
            r.setOrganizationName(ngoProfile.getOrganizationName());
            r.setRegistrationNumber(ngoProfile.getRegistrationNumber());
            r.setOrganizationAddress(ngoProfile.getAddress());
            r.setContactPerson(ngoProfile.getContactPerson());
            r.setVerified(ngoProfile.getVerificationStatus() == VerificationStatus.APPROVED);
        } else {
            r.setVerified(true);
        }

        if (user.getRole() == Role.DONOR && donorProfile != null) {
            r.setOrganizationName(donorProfile.getOrganizationName());
            r.setAddress(donorProfile.getAddress());
        }

        if (user.getRole() == Role.VOLUNTEER && volunteerProfile != null) {
            r.setAddress(volunteerProfile.getAddress());
            r.setAvailability(volunteerProfile.getAvailability());
            r.setServiceArea(volunteerProfile.getPreferredServiceArea());
        }

        return r;
    }

    public static String resolveDisplayName(User user) {
        if (user == null) return null;
        if (user.getDonorProfile() != null && user.getDonorProfile().getOrganizationName() != null
            && !user.getDonorProfile().getOrganizationName().isBlank()) {
            return user.getDonorProfile().getOrganizationName();
        }
        if (user.getNgoProfile() != null && user.getNgoProfile().getOrganizationName() != null) {
            return user.getNgoProfile().getOrganizationName();
        }
        return user.getFullName();
    }

    public static DonationResponse toDonationResponse(Donation d) {
        DonationResponse r = new DonationResponse();
        r.setId(d.getId());
        r.setDonorId(d.getDonor().getId());
        r.setDonorName(resolveDisplayName(d.getDonor()));
        r.setFoodName(d.getFoodName());
        r.setCategory(d.getCategory());
        r.setDescription(d.getDescription());
        r.setQuantity(d.getQuantity());
        r.setAvailableQuantity(d.getRemainingQuantity());
        r.setUnit(d.getQuantityUnit());
        r.setImageUrl(d.getImageUrl());
        r.setPreparationDateTime(d.getPreparationDateTime());
        r.setSafeUseDeadline(d.getSafeUntil());
        r.setPickupLocation(d.getPickupAddress());
        r.setCity(d.getCity());
        r.setContactInfo(d.getContactInformation());
        r.setSpecialInstructions(d.getSpecialInstructions());
        r.setStatus(d.getStatus());
        r.setCreatedAt(d.getCreatedAt());
        r.setUpdatedAt(d.getUpdatedAt());
        return r;
    }

    public static DonationRequestResponse toRequestResponse(DonationRequest req) {
        DonationRequestResponse r = new DonationRequestResponse();
        r.setId(req.getId());
        r.setDonationId(req.getDonation().getId());
        r.setDonationName(req.getDonation().getFoodName());
        r.setCategory(req.getDonation().getCategory());
        r.setDonorName(resolveDisplayName(req.getDonation().getDonor()));
        r.setNgoId(req.getNgo().getId());
        r.setNgoName(resolveDisplayName(req.getNgo()));
        r.setRequestedQuantity(req.getRequestedQuantity());
        r.setUnit(req.getDonation().getQuantityUnit());
        r.setMessage(req.getRequestMessage());
        r.setRejectionReason(req.getRejectionReason());
        r.setStatus(req.getStatus());
        r.setCreatedAt(req.getCreatedAt());
        r.setUpdatedAt(req.getUpdatedAt());
        return r;
    }

    public static DeliveryResponse toDeliveryResponse(Delivery del) {
        DonationRequest req = del.getDonationRequest();
        Donation d = req.getDonation();
        User ngo = req.getNgo();

        DeliveryResponse r = new DeliveryResponse();
        r.setId(del.getId());
        r.setRequestId(req.getId());
        r.setDonationId(d.getId());
        r.setFoodName(d.getFoodName());
        r.setQuantity(req.getRequestedQuantity());
        r.setUnit(d.getQuantityUnit());
        r.setDonorName(resolveDisplayName(d.getDonor()));
        r.setPickupLocation(del.getPickupAddress());
        r.setPickupContact(d.getContactInformation());
        r.setNgoName(resolveDisplayName(ngo));
        r.setDropoffLocation(del.getDeliveryAddress());
        r.setDropoffContact(ngo.getFullName() + " · " + ngo.getPhoneNumber());
        if (del.getVolunteer() != null) {
            r.setVolunteerId(del.getVolunteer().getId());
            r.setVolunteerName(del.getVolunteer().getFullName());
        }
        r.setStatus(del.getStatus());
        r.setNotes(del.getNotes());
        r.setSpecialInstructions(d.getSpecialInstructions());
        r.setReceiptConfirmed(del.isReceiptConfirmed());
        r.setAssignedAt(del.getAssignedAt());
        r.setPickedUpAt(del.getPickedUpAt());
        r.setDeliveredAt(del.getDeliveredAt());
        r.setUpdatedAt(del.getUpdatedAt());
        return r;
    }

    public static NotificationResponse toNotificationResponse(Notification n) {
        NotificationResponse r = new NotificationResponse();
        r.setId(n.getId());
        r.setTitle(n.getTitle());
        r.setMessage(n.getMessage());
        r.setNotificationType(n.getNotificationType());
        r.setRead(n.isRead());
        r.setCreatedAt(n.getCreatedAt());
        return r;
    }
}
