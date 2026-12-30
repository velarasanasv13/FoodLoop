package com.foodloop;

import com.foodloop.enums.DeliveryStatus;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class DeliveryStatusTest {

    @Test
    void validDeliveryStatusTransitions() {
        assertTrue(DeliveryStatus.ASSIGNED.canTransitionTo(DeliveryStatus.ACCEPTED));
        assertTrue(DeliveryStatus.ACCEPTED.canTransitionTo(DeliveryStatus.PICKED_UP));
        assertTrue(DeliveryStatus.PICKED_UP.canTransitionTo(DeliveryStatus.IN_TRANSIT));
        assertTrue(DeliveryStatus.IN_TRANSIT.canTransitionTo(DeliveryStatus.DELIVERED));
        assertTrue(DeliveryStatus.IN_TRANSIT.canTransitionTo(DeliveryStatus.FAILED));
    }

    @Test
    void invalidDeliveryStatusTransitionsAreBlocked() {
        assertFalse(DeliveryStatus.ASSIGNED.canTransitionTo(DeliveryStatus.DELIVERED));
        assertFalse(DeliveryStatus.DELIVERED.canTransitionTo(DeliveryStatus.IN_TRANSIT));
        assertFalse(DeliveryStatus.FAILED.canTransitionTo(DeliveryStatus.PICKED_UP));
    }
}
