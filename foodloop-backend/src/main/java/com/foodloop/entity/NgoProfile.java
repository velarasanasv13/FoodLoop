package com.foodloop.entity;

import com.foodloop.enums.VerificationStatus;
import jakarta.persistence.*;

@Entity
@Table(
    name = "ngo_profiles",
    indexes = {
        @Index(name = "idx_ngo_reg_num", columnList = "registrationNumber", unique = true),
        @Index(name = "idx_ngo_verification", columnList = "verificationStatus")
    }
)
public class NgoProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(nullable = false, length = 180)
    private String organizationName;

    @Column(nullable = false, unique = true, length = 80)
    private String registrationNumber;

    @Column(nullable = false, length = 320)
    private String address;

    @Column(nullable = false, length = 120)
    private String contactPerson;

    @Column(nullable = false, length = 32)
    private String contactNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 24)
    private VerificationStatus verificationStatus = VerificationStatus.PENDING;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getOrganizationName() { return organizationName; }
    public void setOrganizationName(String organizationName) { this.organizationName = organizationName; }

    public String getRegistrationNumber() { return registrationNumber; }
    public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getContactPerson() { return contactPerson; }
    public void setContactPerson(String contactPerson) { this.contactPerson = contactPerson; }

    public String getContactNumber() { return contactNumber; }
    public void setContactNumber(String contactNumber) { this.contactNumber = contactNumber; }

    public VerificationStatus getVerificationStatus() { return verificationStatus; }
    public void setVerificationStatus(VerificationStatus verificationStatus) { this.verificationStatus = verificationStatus; }
}
