package com.foodloop.repository;

import com.foodloop.entity.DonationRequest;
import com.foodloop.enums.RequestStatus;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DonationRequestRepository extends JpaRepository<DonationRequest, Long> {
    List<DonationRequest> findByNgoIdOrderByCreatedAtDesc(Long ngoId);
    List<DonationRequest> findByDonationIdOrderByCreatedAtDesc(Long donationId);
    List<DonationRequest> findByDonationDonorIdOrderByCreatedAtDesc(Long donorId);
    long countByStatus(RequestStatus status);
    boolean existsByDonationIdAndStatusIn(Long donationId, List<RequestStatus> statuses);
}
