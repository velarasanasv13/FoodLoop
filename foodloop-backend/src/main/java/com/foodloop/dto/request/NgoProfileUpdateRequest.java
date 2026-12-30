package com.foodloop.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class NgoProfileUpdateRequest {

    @NotBlank(message = "Organization name is required.")
    @Size(max = 180)
    private String organizationName;

    @NotBlank(message = "Address is required.")
    @Size(max = 320)
    private String address;

    @NotBlank(message = "Contact person is required.")
    @Size(max = 120)
    private String contactPerson;

    @NotBlank(message = "Contact number is required.")
    @Size(max = 32)
    private String contactNumber;

    public String getOrganizationName() { return organizationName; }
    public void setOrganizationName(String organizationName) { this.organizationName = organizationName; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getContactPerson() { return contactPerson; }
    public void setContactPerson(String contactPerson) { this.contactPerson = contactPerson; }

    public String getContactNumber() { return contactNumber; }
    public void setContactNumber(String contactNumber) { this.contactNumber = contactNumber; }
}
