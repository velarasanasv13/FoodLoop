package com.foodloop.config;

import com.foodloop.entity.AuditLog;
import com.foodloop.entity.Delivery;
import com.foodloop.entity.Donation;
import com.foodloop.entity.DonationRequest;
import com.foodloop.entity.DonorProfile;
import com.foodloop.entity.NgoProfile;
import com.foodloop.entity.NgoVerification;
import com.foodloop.entity.Notification;
import com.foodloop.entity.User;
import com.foodloop.entity.VolunteerProfile;
import com.foodloop.enums.AccountStatus;
import com.foodloop.enums.DeliveryStatus;
import com.foodloop.enums.DonationStatus;
import com.foodloop.enums.FoodCategory;
import com.foodloop.enums.NotificationType;
import com.foodloop.enums.RequestStatus;
import com.foodloop.enums.Role;
import com.foodloop.enums.VerificationStatus;
import com.foodloop.repository.AuditLogRepository;
import com.foodloop.repository.DeliveryRepository;
import com.foodloop.repository.DonationRepository;
import com.foodloop.repository.DonationRequestRepository;
import com.foodloop.repository.DonorProfileRepository;
import com.foodloop.repository.NgoProfileRepository;
import com.foodloop.repository.NgoVerificationRepository;
import com.foodloop.repository.NotificationRepository;
import com.foodloop.repository.UserRepository;
import com.foodloop.repository.VolunteerProfileRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Populates realistic starter data ONLY when running with --spring.profiles.active=demo.
 * Never executes in default PostgreSQL or Docker production profiles.
 */
@Component
@Profile("demo")
public class DemoDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final DonorProfileRepository donorProfileRepository;
    private final NgoProfileRepository ngoProfileRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;
    private final NgoVerificationRepository ngoVerificationRepository;
    private final DonationRepository donationRepository;
    private final DonationRequestRepository requestRepository;
    private final DeliveryRepository deliveryRepository;
    private final NotificationRepository notificationRepository;
    private final AuditLogRepository auditLogRepository;
    private final PasswordEncoder passwordEncoder;

    public DemoDataSeeder(
        UserRepository userRepository,
        DonorProfileRepository donorProfileRepository,
        NgoProfileRepository ngoProfileRepository,
        VolunteerProfileRepository volunteerProfileRepository,
        NgoVerificationRepository ngoVerificationRepository,
        DonationRepository donationRepository,
        DonationRequestRepository requestRepository,
        DeliveryRepository deliveryRepository,
        NotificationRepository notificationRepository,
        AuditLogRepository auditLogRepository,
        PasswordEncoder passwordEncoder
    ) {
        this.userRepository = userRepository;
        this.donorProfileRepository = donorProfileRepository;
        this.ngoProfileRepository = ngoProfileRepository;
        this.volunteerProfileRepository = volunteerProfileRepository;
        this.ngoVerificationRepository = ngoVerificationRepository;
        this.donationRepository = donationRepository;
        this.requestRepository = requestRepository;
        this.deliveryRepository = deliveryRepository;
        this.notificationRepository = notificationRepository;
        this.auditLogRepository = auditLogRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            return;
        }

        // 1. Users (all passwords BCrypt-encoded)
        User admin = createUser("Aarav Mehta", "admin@foodloop.org", "+91 98201 00100", "FoodLoop@2026", Role.ADMIN, AccountStatus.ACTIVE);

        User donor1 = createUser("Priya Nair", "donor@foodloop.org", "+91 98201 22410", "FoodLoop@2026", Role.DONOR, AccountStatus.ACTIVE);
        DonorProfile dp1 = new DonorProfile();
        dp1.setUser(donor1);
        dp1.setOrganizationName("GreenLeaf Bistro & Kitchen");
        dp1.setAddress("42 MG Road, Indiranagar, Bengaluru");
        dp1.setContactInformation("Chef Priya · +91 98201 22410");
        donorProfileRepository.save(dp1);

        User donor2 = createUser("Vikram Singh", "ops@grandpavilion.in", "+91 99001 66742", "FoodLoop@2026", Role.DONOR, AccountStatus.ACTIVE);
        DonorProfile dp2 = new DonorProfile();
        dp2.setUser(donor2);
        dp2.setOrganizationName("Grand Pavilion Hotel");
        dp2.setAddress("15 Airport Road, Pune");
        dp2.setContactInformation("Banquet Ops · +91 99001 66742");
        donorProfileRepository.save(dp2);

        User ngoVerified = createUser("Rohan Deshmukh", "ngo@foodloop.org", "+91 98111 45092", "FoodLoop@2026", Role.NGO, AccountStatus.ACTIVE);
        NgoProfile np1 = new NgoProfile();
        np1.setUser(ngoVerified);
        np1.setOrganizationName("HopePlate Community Foundation");
        np1.setRegistrationNumber("NGO-KA-2021-88412");
        np1.setAddress("18 Residency Road, Shanthala Nagar, Bengaluru");
        np1.setContactPerson("Rohan Deshmukh");
        np1.setContactNumber("+91 98111 45092");
        np1.setVerificationStatus(VerificationStatus.APPROVED);
        ngoProfileRepository.save(np1);

        User ngoPending = createUser("Meera Krishnan", "harvest@sevacare.org", "+91 98765 11220", "FoodLoop@2026", Role.NGO, AccountStatus.PENDING_VERIFICATION);
        NgoProfile np2 = new NgoProfile();
        np2.setUser(ngoPending);
        np2.setOrganizationName("SevaCare Meal Trust");
        np2.setRegistrationNumber("NGO-MH-2023-44901");
        np2.setAddress("104 Linking Road, Bandra West, Mumbai");
        np2.setContactPerson("Meera Krishnan");
        np2.setContactNumber("+91 98765 11220");
        np2.setVerificationStatus(VerificationStatus.PENDING);
        ngoProfileRepository.save(np2);

        NgoVerification pendingVerification = new NgoVerification();
        pendingVerification.setNgoProfile(np2);
        pendingVerification.setStatus(VerificationStatus.PENDING);
        ngoVerificationRepository.save(pendingVerification);

        User volunteer = createUser("Ananya Iyer", "volunteer@foodloop.org", "+91 98450 77321", "FoodLoop@2026", Role.VOLUNTEER, AccountStatus.ACTIVE);
        VolunteerProfile vp1 = new VolunteerProfile();
        vp1.setUser(volunteer);
        vp1.setAddress("7th Cross, Koramangala 4th Block, Bengaluru");
        vp1.setAvailability("Evenings & Weekends (5 PM – 10 PM)");
        vp1.setPreferredServiceArea("Koramangala, Indiranagar, HSR Layout");
        vp1.setActive(true);
        volunteerProfileRepository.save(vp1);

        // 2. Donations
        LocalDateTime now = LocalDateTime.now();

        Donation d1 = createDonation(
            donor1,
            "Wholesome Lentil Curry & Herb Rice Trays",
            FoodCategory.COOKED_FOOD,
            "Freshly prepared buffet surplus sealed in biodegradable kraft trays. Mild vegetarian dishes kept at safe holding temperature.",
            BigDecimal.valueOf(45), BigDecimal.valueOf(30), "meals",
            now.minusHours(1), now.plusHours(8),
            "GreenLeaf Bistro, 42 MG Road, Indiranagar", "Bengaluru",
            "Chef Priya · +91 98201 22410", "Bring insulated thermal boxes. Enter via rear kitchen gate.",
            DonationStatus.AVAILABLE
        );

        createDonation(
            donor1,
            "Organic Harvest Vegetables Crate",
            FoodCategory.VEGETABLES,
            "Surplus farm-direct produce including vine tomatoes, kale, bell peppers, carrots, and broccoli from morning sorting.",
            BigDecimal.valueOf(32), BigDecimal.valueOf(32), "kg",
            now.minusHours(3), now.plusHours(48),
            "FreshMart Organic Hub, Koramangala", "Bengaluru",
            "Store Lead · +91 98451 90311", "Wooden crates available to borrow; return within 48 hours.",
            DonationStatus.AVAILABLE
        );

        createDonation(
            donor2,
            "Seasonal Mixed Fruits Baskets",
            FoodCategory.FRUITS,
            "Ripe apples, oranges, pears, and grapes surplus from a wellness summit. Clean and ready for immediate community distribution.",
            BigDecimal.valueOf(20), BigDecimal.valueOf(20), "kg",
            now.minusHours(2), now.plusHours(30),
            "Grand Pavilion Hotel, Banquet Hall B", "Pune",
            "Vikram Singh · +91 99001 66742", "Keep shaded during transport; fragile fruit on top layer.",
            DonationStatus.AVAILABLE
        );

        Donation d4 = createDonation(
            donor2,
            "Artisan Sourdough & Croissant Assortment",
            FoodCategory.BAKERY_ITEMS,
            "End-of-day fresh sourdough loaves, seeded rolls, and croissants packed cleanly in unbleached kraft bags.",
            BigDecimal.valueOf(60), BigDecimal.valueOf(30), "pieces",
            now.minusHours(3), now.plusHours(20),
            "Hearth & Crumb Bakery, Bandra West", "Mumbai",
            "Bakery Desk · +91 98209 55110", "Store dry. Handle gently.",
            DonationStatus.AVAILABLE
        );

        Donation d5 = createDonation(
            donor1,
            "Pantry Staples & Packaged Grain Packs",
            FoodCategory.PACKAGED_FOOD,
            "Unopened whole-grain pasta, canned chickpeas, oat jars, and dry rice pouches approaching promotional rotation.",
            BigDecimal.valueOf(28), BigDecimal.valueOf(10), "boxes",
            now.minusHours(10), now.plusDays(10),
            "GreenLeaf Pantry Annex, Whitefield", "Bengaluru",
            "Chef Priya · +91 98201 22410", "Dry storage only. Loading dock accessible.",
            DonationStatus.RESERVED
        );

        Donation d6 = createDonation(
            donor1,
            "Executive Lunch Boxes (Vegetarian)",
            FoodCategory.COOKED_FOOD,
            "Individually boxed vegetarian meals from a canceled afternoon summit — pulao, salad, and flatbread.",
            BigDecimal.valueOf(50), BigDecimal.ZERO, "meals",
            now.minusHours(16), now.plusHours(2),
            "GreenLeaf Bistro, 42 MG Road, Indiranagar", "Bengaluru",
            "Chef Priya · +91 98201 22410", "Completed pickup.",
            DonationStatus.COMPLETED
        );

        // 3. Donation Requests & Deliveries
        DonationRequest r1 = createRequest(d1, ngoVerified, BigDecimal.valueOf(15), "Dinner service at Shanthala Night Shelter at 7:30 PM.", RequestStatus.REQUESTED);
        DonationRequest r2 = createRequest(d5, ngoVerified, BigDecimal.valueOf(18), "Weekly family nutrition kits for 45 households.", RequestStatus.ASSIGNED);
        DonationRequest r3 = createRequest(d6, ngoVerified, BigDecimal.valueOf(50), "Afternoon community kitchen distribution.", RequestStatus.DELIVERED);
        DonationRequest r4 = createRequest(d4, ngoVerified, BigDecimal.valueOf(30), "Morning breakfast program for schoolchildren.", RequestStatus.APPROVED);

        Delivery del1 = new Delivery();
        del1.setDonationRequest(r2);
        del1.setVolunteer(volunteer);
        del1.setPickupAddress("GreenLeaf Pantry Annex, Whitefield, Bengaluru");
        del1.setDeliveryAddress(np1.getAddress());
        del1.setStatus(DeliveryStatus.IN_TRANSIT);
        del1.setPickedUpAt(Instant.now().minus(30, ChronoUnit.MINUTES));
        deliveryRepository.save(del1);

        Delivery del2 = new Delivery();
        del2.setDonationRequest(r4);
        del2.setVolunteer(null); // open task for volunteers
        del2.setPickupAddress("Hearth & Crumb Bakery, Bandra West, Mumbai");
        del2.setDeliveryAddress(np1.getAddress());
        del2.setStatus(DeliveryStatus.ASSIGNED);
        deliveryRepository.save(del2);

        Delivery del3 = new Delivery();
        del3.setDonationRequest(r3);
        del3.setVolunteer(volunteer);
        del3.setPickupAddress("GreenLeaf Bistro, 42 MG Road, Indiranagar, Bengaluru");
        del3.setDeliveryAddress(np1.getAddress());
        del3.setStatus(DeliveryStatus.DELIVERED);
        del3.setPickedUpAt(Instant.now().minus(5, ChronoUnit.HOURS));
        del3.setDeliveredAt(Instant.now().minus(4, ChronoUnit.HOURS));
        del3.setReceiptConfirmed(true);
        deliveryRepository.save(del3);

        // 4. Notifications
        saveNotification(donor1, "New donation request received", "HopePlate Foundation requested 15 meals of Wholesome Lentil Curry.", NotificationType.REQUEST_CREATED, false);
        saveNotification(ngoVerified, "Delivery in transit", "Ananya Iyer is delivering 18 boxes of Pantry Staples to your center.", NotificationType.DELIVERY_UPDATED, false);
        saveNotification(admin, "NGO verification pending", "SevaCare Meal Trust submitted registration NGO-MH-2023-44901 for review.", NotificationType.SYSTEM, false);
        saveNotification(volunteer, "New delivery task open", "30 artisan bakery pieces await pickup in Bandra West.", NotificationType.DELIVERY_ASSIGNED, false);

        // 5. Audit logs (for Admin Command Center Recent Activities)
        saveAudit(ngoVerified, "REQUEST_CREATED", "DonationRequest", r1.getId(), "HopePlate requested 15 meals of Lentil Curry");
        saveAudit(volunteer, "DELIVERY_STATUS_IN_TRANSIT", "Delivery", del1.getId(), "Pantry Staples en route to HopePlate");
        saveAudit(ngoPending, "USER_REGISTERED", "NgoProfile", np2.getId(), "SevaCare Meal Trust awaiting verification");
        saveAudit(donor2, "DONATION_CREATED", "Donation", d4.getId(), "Listed 60 artisan bakery pieces in Mumbai");
    }

    private User createUser(String name, String email, String phone, String rawPwd, Role role, AccountStatus status) {
        User u = new User();
        u.setFullName(name);
        u.setEmail(email);
        u.setPhoneNumber(phone);
        u.setPassword(passwordEncoder.encode(rawPwd));
        u.setRole(role);
        u.setAccountStatus(status);
        return userRepository.save(u);
    }

    private Donation createDonation(
        User donor, String name, FoodCategory cat, String desc,
        BigDecimal qty, BigDecimal remaining, String unit,
        LocalDateTime prep, LocalDateTime safeUntil,
        String address, String city, String contact, String notes,
        DonationStatus status
    ) {
        Donation d = new Donation();
        d.setDonor(donor);
        d.setFoodName(name);
        d.setCategory(cat);
        d.setDescription(desc);
        d.setQuantity(qty);
        d.setRemainingQuantity(remaining);
        d.setQuantityUnit(unit);
        d.setPreparationDateTime(prep);
        d.setSafeUntil(safeUntil);
        d.setPickupAddress(address);
        d.setCity(city);
        d.setContactInformation(contact);
        d.setSpecialInstructions(notes);
        d.setStatus(status);
        return donationRepository.save(d);
    }

    private DonationRequest createRequest(Donation d, User ngo, BigDecimal qty, String msg, RequestStatus status) {
        DonationRequest r = new DonationRequest();
        r.setDonation(d);
        r.setNgo(ngo);
        r.setRequestedQuantity(qty);
        r.setRequestMessage(msg);
        r.setStatus(status);
        return requestRepository.save(r);
    }

    private void saveNotification(User recipient, String title, String message, NotificationType type, boolean read) {
        Notification n = new Notification();
        n.setRecipient(recipient);
        n.setTitle(title);
        n.setMessage(message);
        n.setNotificationType(type);
        n.setRead(read);
        notificationRepository.save(n);
    }

    private void saveAudit(User actor, String action, String resourceType, Long resourceId, String details) {
        AuditLog a = new AuditLog();
        a.setActorId(actor.getId());
        a.setActorEmail(actor.getEmail());
        a.setAction(action);
        a.setResourceType(resourceType);
        a.setResourceId(resourceId);
        a.setDetails(details);
        auditLogRepository.save(a);
    }
}
