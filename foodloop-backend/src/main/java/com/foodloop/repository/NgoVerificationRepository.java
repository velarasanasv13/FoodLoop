package com.foodloop.repository;

import com.foodloop.entity.NgoVerification;
import com.foodloop.enums.VerificationStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface NgoVerificationRepository extends JpaRepository<NgoVerification, Long> {
    List<NgoVerification> findByStatusOrderBySubmittedAtDesc(VerificationStatus status);
    List<NgoVerification> findByNgoProfileIdOrderBySubmittedAtDesc(Long ngoProfileId);
}
