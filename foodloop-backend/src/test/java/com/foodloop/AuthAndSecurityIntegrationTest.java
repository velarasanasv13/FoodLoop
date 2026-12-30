package com.foodloop;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.foodloop.dto.request.LoginRequest;
import com.foodloop.dto.request.RegisterRequest;
import com.foodloop.enums.Role;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(locations = "classpath:application-test.properties")
class AuthAndSecurityIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    @Test
    void adminSelfRegistrationIsForbidden() throws Exception {
        RegisterRequest req = new RegisterRequest();
        req.setFullName("Mallory");
        req.setEmail("mallory@example.com");
        req.setPhone("9876543210");
        req.setPassword("secret123");
        req.setRole(Role.ADMIN);

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isForbidden());
    }

    @Test
    void donorCanRegisterAndLoginAndAdminEndpointIsDenied() throws Exception {
        RegisterRequest reg = new RegisterRequest();
        reg.setFullName("Priya Nair");
        reg.setEmail("priya.donor@example.com");
        reg.setPhone("+919820122410");
        reg.setPassword("StrongPass1!");
        reg.setRole(Role.DONOR);
        reg.setOrganizationName("GreenLeaf Bistro");
        reg.setAddress("42 MG Road, Bengaluru");
        reg.setContactInfo("Chef Priya");

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(reg)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.token").isNotEmpty())
            .andExpect(jsonPath("$.user.role").value("DONOR"));

        LoginRequest login = new LoginRequest();
        login.setEmail("priya.donor@example.com");
        login.setPassword("StrongPass1!");

        String body = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(login)))
            .andExpect(status().isOk())
            .andExpect(cookie().exists("foodloop_session"))
            .andReturn().getResponse().getContentAsString();

        String token = objectMapper.readTree(body).get("token").asText();

        mockMvc.perform(get("/api/admin/dashboard")
                .header("Authorization", "Bearer " + token))
            .andExpect(status().isForbidden());
    }

    @Test
    void unauthenticatedRequestsToProtectedEndpointsReturn401() throws Exception {
        mockMvc.perform(get("/api/donations"))
            .andExpect(status().isUnauthorized());
    }
}
