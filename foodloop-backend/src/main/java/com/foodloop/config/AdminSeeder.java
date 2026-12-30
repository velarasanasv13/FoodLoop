package com.foodloop.config;

import com.foodloop.entity.User;
import com.foodloop.enums.AccountStatus;
import com.foodloop.enums.Role;
import com.foodloop.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${foodloop.admin.seed.enabled:false}")
    private boolean seedEnabled;

    @Value("${foodloop.admin.seed.email:admin@foodloop.org}")
    private String adminEmail;

    @Value("${foodloop.admin.seed.password:}")
    private String adminPassword;

    @Value("${foodloop.admin.seed.name:FoodLoop Administrator}")
    private String adminName;

    public AdminSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        if (!seedEnabled || adminPassword == null || adminPassword.isBlank()) {
            return;
        }
        if (userRepository.existsByEmailIgnoreCase(adminEmail)) {
            return;
        }
        User admin = new User();
        admin.setFullName(adminName);
        admin.setEmail(adminEmail.toLowerCase());
        admin.setPhoneNumber("+91 80 4123 9800");
        admin.setPassword(passwordEncoder.encode(adminPassword));
        admin.setRole(Role.ADMIN);
        admin.setAccountStatus(AccountStatus.ACTIVE);
        userRepository.save(admin);
    }
}
