package com.foodloop.service;

import com.foodloop.dto.request.NgoProfileUpdateRequest;
import com.foodloop.dto.response.UserResponse;
import com.foodloop.entity.NgoProfile;
import com.foodloop.entity.User;
import com.foodloop.exception.ResourceNotFoundException;
import com.foodloop.repository.NgoProfileRepository;
import com.foodloop.util.EntityMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NgoService {

    private final NgoProfileRepository ngoProfileRepository;

    public NgoService(NgoProfileRepository ngoProfileRepository) {
        this.ngoProfileRepository = ngoProfileRepository;
    }

    @Transactional(readOnly = true)
    public UserResponse getProfile(Long userId) {
        NgoProfile profile = ngoProfileRepository.findByUserId(userId)
            .orElseThrow(() -> new ResourceNotFoundException("NGO profile not found."));
        User user = profile.getUser();
        return EntityMapper.toUserResponse(user, null, profile, null, 0);
    }

    @Transactional
    public UserResponse updateProfile(Long userId, NgoProfileUpdateRequest req) {
        NgoProfile profile = ngoProfileRepository.findByUserId(userId)
            .orElseThrow(() -> new ResourceNotFoundException("NGO profile not found."));
        profile.setOrganizationName(req.getOrganizationName().trim());
        profile.setAddress(req.getAddress().trim());
        profile.setContactPerson(req.getContactPerson().trim());
        profile.setContactNumber(req.getContactNumber().trim());
        NgoProfile saved = ngoProfileRepository.save(profile);
        return EntityMapper.toUserResponse(saved.getUser(), null, saved, null, 0);
    }
}
