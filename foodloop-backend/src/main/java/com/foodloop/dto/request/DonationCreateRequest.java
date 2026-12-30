package com.foodloop.dto.request;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.foodloop.enums.FoodCategory;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class DonationCreateRequest {

    @NotBlank(message = "Food name is required.")
    @Size(max = 180)
    private String foodName;

    @NotNull(message = "Food category is required.")
    private FoodCategory category;

    @NotBlank(message = "Description is required.")
    @Size(max = 1200)
    private String description;

    @NotNull(message = "Quantity is required.")
    @Positive(message = "Quantity must be greater than zero.")
    private BigDecimal quantity;

    @NotBlank(message = "Quantity unit is required.")
    @JsonAlias({"unit"})
    private String quantityUnit;

    @NotNull(message = "Preparation date and time is required.")
    private LocalDateTime preparationDateTime;

    @NotNull(message = "Safe-use deadline is required.")
    @Future(message = "Safe-use deadline must be in the future.")
    @JsonAlias({"safeUseDeadline"})
    private LocalDateTime safeUntil;

    @NotBlank(message = "Pickup location is required.")
    @JsonAlias({"pickupLocation"})
    private String pickupAddress;

    @NotBlank(message = "City is required.")
    private String city;

    @NotBlank(message = "Contact information is required.")
    @JsonAlias({"contactInfo"})
    private String contactInformation;

    @Size(max = 600)
    private String specialInstructions;

    public String getFoodName() { return foodName; }
    public void setFoodName(String foodName) { this.foodName = foodName; }

    public FoodCategory getCategory() { return category; }
    public void setCategory(FoodCategory category) { this.category = category; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public BigDecimal getQuantity() { return quantity; }
    public void setQuantity(BigDecimal quantity) { this.quantity = quantity; }

    public String getQuantityUnit() { return quantityUnit; }
    public void setQuantityUnit(String quantityUnit) { this.quantityUnit = quantityUnit; }

    public LocalDateTime getPreparationDateTime() { return preparationDateTime; }
    public void setPreparationDateTime(LocalDateTime preparationDateTime) { this.preparationDateTime = preparationDateTime; }

    public LocalDateTime getSafeUntil() { return safeUntil; }
    public void setSafeUntil(LocalDateTime safeUntil) { this.safeUntil = safeUntil; }

    public String getPickupAddress() { return pickupAddress; }
    public void setPickupAddress(String pickupAddress) { this.pickupAddress = pickupAddress; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getContactInformation() { return contactInformation; }
    public void setContactInformation(String contactInformation) { this.contactInformation = contactInformation; }

    public String getSpecialInstructions() { return specialInstructions; }
    public void setSpecialInstructions(String specialInstructions) { this.specialInstructions = specialInstructions; }
}
