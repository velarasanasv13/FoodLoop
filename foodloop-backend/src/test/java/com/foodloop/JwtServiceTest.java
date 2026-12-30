package com.foodloop;

import com.foodloop.entity.User;
import com.foodloop.enums.AccountStatus;
import com.foodloop.enums.Role;
import com.foodloop.security.CustomUserDetails;
import com.foodloop.security.JwtService;
import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {

    private final JwtService jwtService = new JwtService(
        "dGVzdC1vbmx5LWZvb2Rsb29wLXNlY3JldC1rZXktbXVzdC1iZS1hdC1sZWFzdC0zMi1ieXRlcy1sb25n",
        3600000L
    );

    @Test
    void generateAndValidateTokenIncludesUserIdEmailAndRole() {
        User user = new User();
        user.setId(42L);
        user.setEmail("donor@foodloop.org");
        user.setPassword("hashed");
        user.setRole(Role.DONOR);
        user.setAccountStatus(AccountStatus.ACTIVE);

        String token = jwtService.generateToken(new CustomUserDetails(user));
        assertTrue(jwtService.isTokenValid(token));

        Claims claims = jwtService.parseClaims(token);
        assertEquals("donor@foodloop.org", claims.getSubject());
        assertEquals(42, claims.get("userId", Integer.class));
        assertEquals("DONOR", claims.get("role", String.class));
    }

    @Test
    void invalidTokenIsRejected() {
        assertFalse(jwtService.isTokenValid("invalid.jwt.token"));
    }

    @Test
    void expiredTokenIsRejected() {
        JwtService shortLived = new JwtService(
            "dGVzdC1vbmx5LWZvb2Rsb29wLXNlY3JldC1rZXktbXVzdC1iZS1hdC1sZWFzdC0zMi1ieXRlcy1sb25n",
            -1000L
        );
        User user = new User();
        user.setId(7L);
        user.setEmail("expired@foodloop.org");
        user.setPassword("hashed");
        user.setRole(Role.NGO);
        user.setAccountStatus(AccountStatus.ACTIVE);

        String token = shortLived.generateToken(new CustomUserDetails(user));
        assertFalse(jwtService.isTokenValid(token));
    }
}
