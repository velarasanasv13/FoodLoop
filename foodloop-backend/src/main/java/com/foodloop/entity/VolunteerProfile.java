package com.foodloop.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "volunteer_profiles")
public class VolunteerProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(nullable = false, length = 320)
    private String address;

    @Column(nullable = false, length = 180)
    private String availability;

    @Column(nullable = false, length = 240)
    private String preferredServiceArea;

    @Column(nullable = false)
    private boolean active = true;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getAvailability() { return availability; }
    public void setAvailability(String availability) { this.availability = availability; }

    public String getPreferredServiceArea() { return preferredServiceArea; }
    public void setPreferredServiceArea(String preferredServiceArea) { this.preferredServiceArea = preferredServiceArea; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
