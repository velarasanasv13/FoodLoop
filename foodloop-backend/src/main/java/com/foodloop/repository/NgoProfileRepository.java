package com.foodloop.repository;

import com.foodloop.entity.NgoProfile;
import com.foodloop.enums.VerificationStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NgoProfileRepository extends JpaRepository<NgoProfile, Long> {
    Optional<NgoProfile> findByUserId(Long userId);
    boolean existsByRegistrationNumber(String registrationNumber);
    List<NgoProfile> findByVerificationStatus(VerificationStatus status);
    long countByVerificationStatus(VerificationStatus status);
}
