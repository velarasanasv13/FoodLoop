package com.foodloop.dto.request;

import com.foodloop.enums.DeliveryStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class DeliveryStatusUpdateRequest {

    @NotNull(message = "Delivery status is required.")
    private DeliveryStatus status;

    @Size(max = 500)
    private String notes;

    public DeliveryStatus getStatus() { return status; }
    public void setStatus(DeliveryStatus status) { this.status = status; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }
}
