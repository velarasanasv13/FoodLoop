package com.foodloop.enums;

public enum DeliveryStatus {
    ASSIGNED,
    ACCEPTED,
    PICKED_UP,
    IN_TRANSIT,
    DELIVERED,
    FAILED;

    public boolean canTransitionTo(DeliveryStatus next) {
        if (this == next) return true;
        return switch (this) {
            case ASSIGNED -> next == ACCEPTED || next == FAILED;
            case ACCEPTED -> next == PICKED_UP || next == FAILED;
            case PICKED_UP -> next == IN_TRANSIT || next == FAILED;
            case IN_TRANSIT -> next == DELIVERED || next == FAILED;
            case DELIVERED, FAILED -> false;
        };
    }
}
