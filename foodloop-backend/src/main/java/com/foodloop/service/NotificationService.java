package com.foodloop.service;

import com.foodloop.dto.response.NotificationResponse;
import com.foodloop.entity.Notification;
import com.foodloop.entity.User;
import com.foodloop.enums.NotificationType;
import com.foodloop.exception.ResourceNotFoundException;
import com.foodloop.repository.NotificationRepository;
import com.foodloop.util.EntityMapper;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public void notify(User recipient, String title, String message, NotificationType type) {
        if (recipient == null) return;
        Notification n = new Notification();
        n.setRecipient(recipient);
        n.setTitle(title);
        n.setMessage(message);
        n.setNotificationType(type);
        n.setRead(false);
        notificationRepository.save(n);
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getForUser(Long userId) {
        return notificationRepository.findByRecipientIdOrderByCreatedAtDesc(userId)
            .stream()
            .map(EntityMapper::toNotificationResponse)
            .toList();
    }

    @Transactional
    public NotificationResponse markAsRead(Long notificationId, Long userId) {
        Notification n = notificationRepository.findByIdAndRecipientId(notificationId, userId)
            .orElseThrow(() -> new ResourceNotFoundException("Notification not found."));
        n.setRead(true);
        return EntityMapper.toNotificationResponse(notificationRepository.save(n));
    }
}
