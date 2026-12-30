package com.foodloop.service;

import com.foodloop.dto.request.LoginRequest;
import com.foodloop.dto.request.RegisterRequest;
import com.foodloop.dto.response.AuthResponse;
import com.foodloop.dto.response.UserResponse;
import com.foodloop.entity.DonorProfile;
import com.foodloop.entity.NgoProfile;
import com.foodloop.entity.NgoVerification;
import com.foodloop.entity.User;
import com.foodloop.entity.VolunteerProfile;
import com.foodloop.enums.AccountStatus;
import com.foodloop.enums.DeliveryStatus;
import com.foodloop.enums.Role;
import com.foodloop.enums.VerificationStatus;
import com.foodloop.exception.BusinessException;
import com.foodloop.exception.ResourceNotFoundException;
import com.foodloop.repository.DeliveryRepository;
import com.foodloop.repository.DonorProfileRepository;
import com.foodloop.repository.NgoProfileRepository;
import com.foodloop.repository.NgoVerificationRepository;
import com.foodloop.repository.UserRepository;
import com.foodloop.repository.VolunteerProfileRepository;
import com.foodloop.security.CustomUserDetails;
import com.foodloop.security.JwtService;
import com.foodloop.util.EntityMapper;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final DonorProfileRepository donorProfileRepository;
    private final NgoProfileRepository ngoProfileRepository;
    private final VolunteerProfileRepository volunteerProfileRepository;
    private final NgoVerificationRepository ngoVerificationRepository;
    private final DeliveryRepository deliveryRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final AuditLogService auditLogService;

    public AuthService(
        UserRepository userRepository,
        DonorProfileRepository donorProfileRepository,
        NgoProfileRepository ngoProfileRepository,
        VolunteerProfileRepository volunteerProfileRepository,
        NgoVerificationRepository ngoVerificationRepository,
        DeliveryRepository deliveryRepository,
        PasswordEncoder passwordEncoder,
        AuthenticationManager authenticationManager,
        JwtService jwtService,
        AuditLogService auditLogService
    ) {
        this.userRepository = userRepository;
        this.donorProfileRepository = donorProfileRepository;
        this.ngoProfileRepository = ngoProfileRepository;
        this.volunteerProfileRepository = volunteerProfileRepository;
        this.ngoVerificationRepository = ngoVerificationRepository;
        this.deliveryRepository = deliveryRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.auditLogService = auditLogService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (req.getRole() == Role.ADMIN) {
            throw new BusinessException("Public registration as ADMIN is forbidden. Admin accounts must be provisioned securely.", HttpStatus.FORBIDDEN);
        }

        String email = req.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new BusinessException("An account with this email already exists.", HttpStatus.CONFLICT);
        }

        validateRoleSpecificFields(req);

        User user = new User();
        user.setFullName(req.getFullName().trim());
        user.setEmail(email);
        user.setPhoneNumber(req.getPhone().trim());
        user.setPassword(passwordEncoder.encode(req.getPassword()));
        user.setRole(req.getRole());
        user.setAccountStatus(req.getRole() == Role.NGO ? AccountStatus.PENDING_VERIFICATION : AccountStatus.ACTIVE);

        User saved = userRepository.save(user);

        DonorProfile donorProfile = null;
        NgoProfile ngoProfile = null;
        VolunteerProfile volunteerProfile = null;

        if (saved.getRole() == Role.DONOR) {
            donorProfile = new DonorProfile();
            donorProfile.setUser(saved);
            donorProfile.setOrganizationName(req.getOrganizationName());
            donorProfile.setAddress(req.getAddress().trim());
            donorProfile.setContactInformation(req.getContactInfo().trim());
            donorProfile = donorProfileRepository.save(donorProfile);
        } else if (saved.getRole() == Role.NGO) {
            if (ngoProfileRepository.existsByRegistrationNumber(req.getRegistrationNumber().trim())) {
                throw new BusinessException("An NGO with this registration number is already registered.", HttpStatus.CONFLICT);
            }
            ngoProfile = new NgoProfile();
            ngoProfile.setUser(saved);
            ngoProfile.setOrganizationName(req.getOrganizationName().trim());
            ngoProfile.setRegistrationNumber(req.getRegistrationNumber().trim());
            ngoProfile.setAddress(req.getOrganizationAddress().trim());
            ngoProfile.setContactPerson(req.getContactPerson().trim());
            ngoProfile.setContactNumber(req.getPhone().trim());
            ngoProfile.setVerificationStatus(VerificationStatus.PENDING);
            ngoProfile = ngoProfileRepository.save(ngoProfile);

            NgoVerification verification = new NgoVerification();
            verification.setNgoProfile(ngoProfile);
            verification.setStatus(VerificationStatus.PENDING);
            ngoVerificationRepository.save(verification);
        } else if (saved.getRole() == Role.VOLUNTEER) {
            volunteerProfile = new VolunteerProfile();
            volunteerProfile.setUser(saved);
            volunteerProfile.setAddress(req.getAddress().trim());
            volunteerProfile.setAvailability(req.getAvailability().trim());
            volunteerProfile.setPreferredServiceArea(req.getServiceArea().trim());
            volunteerProfile.setActive(true);
            volunteerProfile = volunteerProfileRepository.save(volunteerProfile);
        }

        auditLogService.log(saved, "USER_REGISTERED", "User", saved.getId(), "Registered with role " + saved.getRole());

        CustomUserDetails userDetails = new CustomUserDetails(saved);
        String token = jwtService.generateToken(userDetails);
        UserResponse userRes = EntityMapper.toUserResponse(saved, donorProfile, ngoProfile, volunteerProfile, 0);

        String message = saved.getRole() == Role.NGO
            ? "NGO registration submitted and pending administrator verification."
            : "Account registered successfully.";

        return new AuthResponse(token, message, userRes);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        Authentication authentication = authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(req.getEmail().trim().toLowerCase(), req.getPassword())
        );
        CustomUserDetails userDetails = (CustomUserDetails) authentication.getPrincipal();
        String token = jwtService.generateToken(userDetails);
        UserResponse userRes = buildUserResponse(userDetails.getId());
        return new AuthResponse(token, "Login successful.", userRes);
    }

    @Transactional(readOnly = true)
    public UserResponse buildUserResponse(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        DonorProfile dp = donorProfileRepository.findByUserId(userId).orElse(null);
        NgoProfile np = ngoProfileRepository.findByUserId(userId).orElse(null);
        VolunteerProfile vp = volunteerProfileRepository.findByUserId(userId).orElse(null);
        long completed = user.getRole() == Role.VOLUNTEER
            ? deliveryRepository.countByVolunteerIdAndStatus(userId, DeliveryStatus.DELIVERED)
            : 0;
        return EntityMapper.toUserResponse(user, dp, np, vp, completed);
    }

    private void validateRoleSpecificFields(RegisterRequest req) {
        switch (req.getRole()) {
            case DONOR -> {
                if (isBlank(req.getAddress())) throw new BusinessException("Donor pickup address is required.");
                if (isBlank(req.getContactInfo())) throw new BusinessException("Donor contact information is required.");
            }
            case NGO -> {
                if (isBlank(req.getOrganizationName())) throw new BusinessException("NGO organization name is required.");
                if (isBlank(req.getRegistrationNumber())) throw new BusinessException("NGO registration number is required.");
                if (isBlank(req.getOrganizationAddress())) throw new BusinessException("NGO organization address is required.");
                if (isBlank(req.getContactPerson())) throw new BusinessException("NGO contact person is required.");
            }
            case VOLUNTEER -> {
                if (isBlank(req.getAddress())) throw new BusinessException("Volunteer address is required.");
                if (isBlank(req.getAvailability())) throw new BusinessException("Volunteer availability is required.");
                if (isBlank(req.getServiceArea())) throw new BusinessException("Volunteer preferred service area is required.");
            }
            default -> throw new BusinessException("Invalid role for public registration.");
        }
    }

    private boolean isBlank(String val) {
        return val == null || val.trim().isEmpty();
    }
}
