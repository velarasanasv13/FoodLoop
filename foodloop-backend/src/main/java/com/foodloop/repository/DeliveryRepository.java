package com.foodloop.repository;

import com.foodloop.entity.Delivery;
import com.foodloop.enums.DeliveryStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DeliveryRepository extends JpaRepository<Delivery, Long> {
    List<Delivery> findByVolunteerIdOrderByAssignedAtDesc(Long volunteerId);
    List<Delivery> findByVolunteerIsNullAndStatusOrderByAssignedAtDesc(DeliveryStatus status);
    Optional<Delivery> findByDonationRequestId(Long requestId);
    long countByStatus(DeliveryStatus status);
    long countByVolunteerIdAndStatus(Long volunteerId, DeliveryStatus status);
}
