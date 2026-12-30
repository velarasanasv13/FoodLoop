package com.foodloop.service;

import com.foodloop.entity.AuditLog;
import com.foodloop.entity.User;
import com.foodloop.repository.AuditLogRepository;
import org.springframework.stereotype.Service;

@Service
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;

    public AuditLogService(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    public void log(User actor, String action, String resourceType, Long resourceId, String details) {
        AuditLog entry = new AuditLog();
        if (actor != null) {
            entry.setActorId(actor.getId());
            entry.setActorEmail(actor.getEmail());
        }
        entry.setAction(action);
        entry.setResourceType(resourceType);
        entry.setResourceId(resourceId);
        entry.setDetails(details);
        auditLogRepository.save(entry);
    }
}
