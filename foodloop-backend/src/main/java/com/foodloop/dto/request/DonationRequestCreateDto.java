package com.foodloop.dto.request;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public class DonationRequestCreateDto {

    @NotNull(message = "Donation ID is required.")
    private Long donationId;

    @NotNull(message = "Requested quantity is required.")
    @Positive(message = "Requested quantity must be positive.")
    private BigDecimal requestedQuantity;

    @Size(max = 800)
    @JsonAlias({"message"})
    private String requestMessage;

    public Long getDonationId() { return donationId; }
    public void setDonationId(Long donationId) { this.donationId = donationId; }

    public BigDecimal getRequestedQuantity() { return requestedQuantity; }
    public void setRequestedQuantity(BigDecimal requestedQuantity) { this.requestedQuantity = requestedQuantity; }

    public String getRequestMessage() { return requestMessage; }
    public void setRequestMessage(String requestMessage) { this.requestMessage = requestMessage; }
}
