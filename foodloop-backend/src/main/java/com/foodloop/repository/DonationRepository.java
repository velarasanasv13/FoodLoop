package com.foodloop.repository;

import com.foodloop.entity.Donation;
import com.foodloop.enums.DonationStatus;
import com.foodloop.enums.FoodCategory;
import jakarta.persistence.LockModeType;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface DonationRepository extends JpaRepository<Donation, Long> {

    List<Donation> findByDonorIdOrderByCreatedAtDesc(Long donorId);

    long countByStatus(DonationStatus status);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT d FROM Donation d WHERE d.id = :id")
    Optional<Donation> findByIdForUpdate(@Param("id") Long id);

    @Query("""
        SELECT d FROM Donation d
        WHERE (:category IS NULL OR d.category = :category)
          AND (:status IS NULL OR d.status = :status)
          AND (:city IS NULL OR LOWER(d.city) LIKE LOWER(CONCAT('%', :city, '%')))
          AND (:search IS NULL OR LOWER(d.foodName) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(d.description) LIKE LOWER(CONCAT('%', :search, '%'))
               OR LOWER(d.city) LIKE LOWER(CONCAT('%', :search, '%')))
          AND (:onlySafe = false OR d.safeUntil > :now)
        """)
    Page<Donation> searchDonations(
        @Param("category") FoodCategory category,
        @Param("status") DonationStatus status,
        @Param("city") String city,
        @Param("search") String search,
        @Param("onlySafe") boolean onlySafe,
        @Param("now") LocalDateTime now,
        Pageable pageable
    );
}
