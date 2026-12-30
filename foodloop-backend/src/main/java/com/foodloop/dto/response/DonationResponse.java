package com.foodloop.dto.response;

import com.foodloop.enums.DonationStatus;
import com.foodloop.enums.FoodCategory;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;

public class DonationResponse {
    private Long id;
    private Long donorId;
    private String donorName;
    private String foodName;
    private FoodCategory category;
    private String description;
    private BigDecimal quantity;
    private BigDecimal availableQuantity;
    private String unit;
    private String imageUrl;
    private LocalDateTime preparationDateTime;
    private LocalDateTime safeUseDeadline;
    private String pickupLocation;
    private String city;
    private String contactInfo;
    private String specialInstructions;
    private DonationStatus status;
    private Instant createdAt;
    private Instant updatedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getDonorId() { return donorId; }
    public void setDonorId(Long donorId) { this.donorId = donorId; }

    public String getDonorName() { return donorName; }
    public void setDonorName(String donorName) { this.donorName = donorName; }

    public String getFoodName() { return foodName; }
    public void setFoodName(String foodName) { this.foodName = foodName; }

    public FoodCategory getCategory() { return category; }
    public void setCategory(FoodCategory category) { this.category = category; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public BigDecimal getQuantity() { return quantity; }
    public void setQuantity(BigDecimal quantity) { this.quantity = quantity; }

    public BigDecimal getAvailableQuantity() { return availableQuantity; }
    public void setAvailableQuantity(BigDecimal availableQuantity) { this.availableQuantity = availableQuantity; }

    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public LocalDateTime getPreparationDateTime() { return preparationDateTime; }
    public void setPreparationDateTime(LocalDateTime preparationDateTime) { this.preparationDateTime = preparationDateTime; }

    public LocalDateTime getSafeUseDeadline() { return safeUseDeadline; }
    public void setSafeUseDeadline(LocalDateTime safeUseDeadline) { this.safeUseDeadline = safeUseDeadline; }

    public String getPickupLocation() { return pickupLocation; }
    public void setPickupLocation(String pickupLocation) { this.pickupLocation = pickupLocation; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getContactInfo() { return contactInfo; }
    public void setContactInfo(String contactInfo) { this.contactInfo = contactInfo; }

    public String getSpecialInstructions() { return specialInstructions; }
    public void setSpecialInstructions(String specialInstructions) { this.specialInstructions = specialInstructions; }

    public DonationStatus getStatus() { return status; }
    public void setStatus(DonationStatus status) { this.status = status; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
