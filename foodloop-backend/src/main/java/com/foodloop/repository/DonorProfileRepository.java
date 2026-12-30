package com.foodloop.repository;

import com.foodloop.entity.DonorProfile;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DonorProfileRepository extends JpaRepository<DonorProfile, Long> {
    Optional<DonorProfile> findByUserId(Long userId);
}
