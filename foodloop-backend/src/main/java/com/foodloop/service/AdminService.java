package com.foodloop.service;

import com.foodloop.dto.response.DeliveryResponse;
import com.foodloop.dto.response.DonationRequestResponse;
import com.foodloop.dto.response.UserResponse;
import com.foodloop.entity.AuditLog;
import com.foodloop.entity.Delivery;
import com.foodloop.entity.Donation;
import com.foodloop.entity.NgoProfile;
import com.foodloop.entity.NgoVerification;
import com.foodloop.entity.User;
import com.foodloop.enums.AccountStatus;
import com.foodloop.enums.DeliveryStatus;
import com.foodloop.enums.DonationStatus;
import com.foodloop.enums.FoodCategory;
import com.foodloop.enums.NotificationType;
import com.foodloop.enums.Role;
import com.foodloop.enums.VerificationStatus;
import com.foodloop.exception.ResourceNotFoundException;
import com.foodloop.repository.AuditLogRepository;
import com.foodloop.repository.DeliveryRepository;
import com.foodloop.repository.DonationRepository;
import com.foodloop.repository.DonationRequestRepository;
import com.foodloop.repository.DonorProfileRepository;
import com.foodloop.repository.NgoProfileRepository;
import com.foodloop.repository.NgoVerificationRepository;
import com.foodloop.repository.UserRepository;
import com.foodloop.repository.VolunteerProfileRepository;
import com.foodloop.util.EntityMapper;
import java.time.Instant;
import java.time.YearMonth;
import java.time.ZoneId;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final DonorProfileRepository donorProfileRepository;
    private final NgoProfileRepository ngoProfileRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;
    private final NgoVerificationRepository ngoVerificationRepository;
    private final DonationRepository donationRepository;
    private final DonationRequestRepository requestRepository;
    private final DeliveryRepository deliveryRepository;
    private final AuditLogRepository auditLogRepository;
    private final NotificationService notificationService;
    private final AuditLogService auditLogService;

    public AdminService(
        UserRepository userRepository,
        DonorProfileRepository donorProfileRepository,
        NgoProfileRepository ngoProfileRepository,
        VolunteerProfileRepository volunteerProfileRepository,
        NgoVerificationRepository ngoVerificationRepository,
        DonationRepository donationRepository,
        DonationRequestRepository requestRepository,
        DeliveryRepository deliveryRepository,
        AuditLogRepository auditLogRepository,
        NotificationService notificationService,
        AuditLogService auditLogService
    ) {
        this.userRepository = userRepository;
        this.donorProfileRepository = donorProfileRepository;
        this.ngoProfileRepository = ngoProfileRepository;
        this.volunteerProfileRepository = volunteerProfileRepository;
        this.ngoVerificationRepository = ngoVerificationRepository;
        this.donationRepository = donationRepository;
        this.requestRepository = requestRepository;
        this.deliveryRepository = deliveryRepository;
        this.auditLogRepository = auditLogRepository;
        this.notificationService = notificationService;
        this.auditLogService = auditLogService;
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getDashboard() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalDonors", userRepository.countByRole(Role.DONOR));
        stats.put("totalNgos", userRepository.countByRole(Role.NGO));
        stats.put("totalVolunteers", userRepository.countByRole(Role.VOLUNTEER));
        stats.put("totalDonations", donationRepository.count());
        stats.put("activeDonations", donationRepository.countByStatus(DonationStatus.AVAILABLE));
        stats.put("pendingNgoVerifications", ngoProfileRepository.countByVerificationStatus(VerificationStatus.PENDING));
        stats.put("completedDeliveries", deliveryRepository.countByStatus(DeliveryStatus.DELIVERED));

        List<Map<String, Object>> recent = auditLogRepository.findTop20ByOrderByCreatedAtDesc().stream()
            .map(this::mapAudit)
            .toList();
        stats.put("recentActivities", recent);
        stats.put("monthlyAnalytics", buildMonthlyAnalytics());
        stats.put("categoryBreakdown", buildCategoryBreakdown());
        return stats;
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getUsers(Role roleFilter) {
        List<User> list = roleFilter == null ? userRepository.findAll() : userRepository.findByRole(roleFilter);
        return list.stream().map(u -> EntityMapper.toUserResponse(
            u,
            donorProfileRepository.findByUserId(u.getId()).orElse(null),
            ngoProfileRepository.findByUserId(u.getId()).orElse(null),
            volunteerProfileRepository.findByUserId(u.getId()).orElse(null),
            u.getRole() == Role.VOLUNTEER ? deliveryRepository.countByVolunteerIdAndStatus(u.getId(), DeliveryStatus.DELIVERED) : 0
        )).toList();
    }

    @Transactional
    public UserResponse updateUserStatus(Long userId, AccountStatus status, Long adminId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        user.setAccountStatus(status);
        User saved = userRepository.save(user);
        User admin = userRepository.findById(adminId).orElse(null);
        auditLogService.log(admin, "USER_STATUS_UPDATED", "User", saved.getId(), "Status set to " + status);
        return EntityMapper.toUserResponse(
            saved,
            donorProfileRepository.findByUserId(saved.getId()).orElse(null),
            ngoProfileRepository.findByUserId(saved.getId()).orElse(null),
            volunteerProfileRepository.findByUserId(saved.getId()).orElse(null),
            0
        );
    }

    @Transactional(readOnly = true)
    public List<UserResponse> getPendingNgos() {
        return ngoProfileRepository.findByVerificationStatus(VerificationStatus.PENDING).stream()
            .map(np -> EntityMapper.toUserResponse(np.getUser(), null, np, null, 0))
            .toList();
    }

    @Transactional
    public UserResponse verifyNgo(Long ngoUserIdOrProfileId, boolean approved, String remarks, Long adminId) {
        NgoProfile profile = ngoProfileRepository.findByUserId(ngoUserIdOrProfileId)
            .or(() -> ngoProfileRepository.findById(ngoUserIdOrProfileId))
            .orElseThrow(() -> new ResourceNotFoundException("NGO profile not found."));

        User admin = userRepository.findById(adminId).orElse(null);
        VerificationStatus next = approved ? VerificationStatus.APPROVED : VerificationStatus.REJECTED;
        profile.setVerificationStatus(next);
        ngoProfileRepository.save(profile);

        User ngoUser = profile.getUser();
        ngoUser.setAccountStatus(approved ? AccountStatus.ACTIVE : AccountStatus.REJECTED);
        userRepository.save(ngoUser);

        NgoVerification verification = new NgoVerification();
        verification.setNgoProfile(profile);
        verification.setReviewedBy(admin);
        verification.setStatus(next);
        verification.setRemarks(remarks);
        verification.setReviewedAt(Instant.now());
        ngoVerificationRepository.save(verification);

        notificationService.notify(
            ngoUser,
            approved ? "NGO Verified!" : "NGO Verification Update",
            approved
                ? profile.getOrganizationName() + " has been verified. You can now request surplus food donations."
                : "Your NGO verification was declined. " + (remarks != null ? remarks : ""),
            approved ? NotificationType.NGO_VERIFIED : NotificationType.NGO_REJECTED
        );
        auditLogService.log(admin, approved ? "NGO_VERIFIED" : "NGO_REJECTED", "NgoProfile", profile.getId(), remarks);
        return EntityMapper.toUserResponse(ngoUser, null, profile, null, 0);
    }

    @Transactional(readOnly = true)
    public List<DonationRequestResponse> getAllRequests() {
        return requestRepository.findAll().stream()
            .map(EntityMapper::toRequestResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<DeliveryResponse> getAllDeliveries() {
        return deliveryRepository.findAll().stream()
            .map(EntityMapper::toDeliveryResponse)
            .toList();
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getReports() {
        long completedDeliveries = deliveryRepository.countByStatus(DeliveryStatus.DELIVERED);
        long totalDeliveries = Math.max(1, deliveryRepository.count());

        Map<String, Object> impactSummary = new LinkedHashMap<>();
        impactSummary.put("totalMealsSaved", donationRepository.count() * 35);
        impactSummary.put("co2AvoidedKg", completedDeliveries * 18);
        impactSummary.put("activeCities", donationRepository.findAll().stream().map(d -> d.getCity().toLowerCase()).distinct().count());
        impactSummary.put("onTimeDeliveryRate", Math.round((completedDeliveries * 1000.0) / totalDeliveries) / 10.0);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("impactSummary", impactSummary);
        response.put("totalDonations", donationRepository.count());
        response.put("completedDeliveries", completedDeliveries);
        response.put("monthlyAnalytics", buildMonthlyAnalytics());
        response.put("categoryBreakdown", buildCategoryBreakdown());
        return response;
    }

    private List<Map<String, Object>> buildCategoryBreakdown() {
        Map<FoodCategory, Long> counts = new EnumMap<>(FoodCategory.class);
        for (Donation d : donationRepository.findAll()) {
            counts.merge(d.getCategory(), 1L, Long::sum);
        }
        List<Map<String, Object>> list = new ArrayList<>();
        counts.forEach((cat, val) -> {
            Map<String, Object> row = new LinkedHashMap<>();
            row.put("name", formatCategory(cat));
            row.put("value", val);
            list.add(row);
        });
        return list;
    }

    private List<Map<String, Object>> buildMonthlyAnalytics() {
        List<Donation> donations = donationRepository.findAll();
        List<Delivery> deliveries = deliveryRepository.findAll();
        ZoneId zone = ZoneId.systemDefault();
        YearMonth current = YearMonth.now(zone);

        List<Map<String, Object>> result = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            YearMonth ym = current.minusMonths(i);
            long donCount = donations.stream()
                .filter(d -> d.getCreatedAt() != null && YearMonth.from(d.getCreatedAt().atZone(zone)).equals(ym))
                .count();
            long delCount = deliveries.stream()
                .filter(d -> d.getStatus() == DeliveryStatus.DELIVERED
                    && d.getDeliveredAt() != null
                    && YearMonth.from(d.getDeliveredAt().atZone(zone)).equals(ym))
                .count();
            long meals = donations.stream()
                .filter(d -> d.getCreatedAt() != null && YearMonth.from(d.getCreatedAt().atZone(zone)).equals(ym))
                .mapToLong(d -> d.getQuantity() != null ? d.getQuantity().longValue() : 0L)
                .sum();

            Map<String, Object> row = new LinkedHashMap<>();
            row.put("month", ym.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH));
            row.put("donations", donCount);
            row.put("deliveries", delCount);
            row.put("meals", meals);
            result.add(row);
        }
        return result;
    }

    private String formatCategory(FoodCategory category) {
        return switch (category) {
            case COOKED_FOOD -> "Cooked Food";
            case VEGETABLES -> "Vegetables";
            case FRUITS -> "Fruits";
            case BAKERY_ITEMS -> "Bakery Items";
            case PACKAGED_FOOD -> "Packaged Food";
            case OTHERS -> "Others";
        };
    }

    private Map<String, Object> mapAudit(AuditLog a) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id", a.getId());
        m.put("text", a.getAction() + (a.getDetails() != null ? " — " + a.getDetails() : ""));
        m.put("time", a.getCreatedAt().toString());
        m.put("type", a.getResourceType() != null ? a.getResourceType().toLowerCase() : "system");
        return m;
    }
}
