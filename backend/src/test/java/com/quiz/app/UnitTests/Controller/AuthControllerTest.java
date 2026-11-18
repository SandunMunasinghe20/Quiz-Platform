package com.quiz.app.UnitTests.Controller;

import com.quiz.app.Controller.AuthController;
import com.quiz.app.DTO.AuthDTO;
import com.quiz.app.DTO.PasswordResetDTO;
import com.quiz.app.Service.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(AuthController.class)
@AutoConfigureMockMvc(addFilters = false)
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private AuthService authService;

    @Test
    void login_ShouldReturnTokensAndOkStatus() throws Exception {
        AuthDTO authDTO = new AuthDTO();
        String[] mockResponse = new String[]{"mock-access-token", "STUDENT"};

        when(authService.login(any(AuthDTO.class))).thenReturn(mockResponse);

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(authDTO)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0]").value("mock-access-token"))
                .andExpect(jsonPath("$[1]").value("STUDENT"));

        verify(authService).login(any(AuthDTO.class));
    }

    @Test
    void verifyEmail_WhenTokenIsValid_ShouldReturnOk() throws Exception {
        String validToken = "valid-token-123";
        when(authService.verifyEmail(validToken)).thenReturn(true);

        mockMvc.perform(get("/api/auth/verify-email")
                        .param("token", validToken))
                .andExpect(status().isOk())
                .andExpect(content().string("Email verified successfully! You can now log in."));

        verify(authService).verifyEmail(validToken);
    }

    @Test
    void verifyEmail_WhenTokenIsInvalid_ShouldReturnBadRequest() throws Exception {
        String invalidToken = "expired-token";
        when(authService.verifyEmail(invalidToken)).thenReturn(false);

        mockMvc.perform(get("/api/auth/verify-email")
                        .param("token", invalidToken))
                .andExpect(status().isBadRequest())
                .andExpect(content().string("Invalid or expired verification link."));

        verify(authService).verifyEmail(invalidToken);
    }

    @Test
    void resetPassword_ShouldReturnSuccessMessageAndOkStatus() throws Exception {
        PasswordResetDTO resetDTO = new PasswordResetDTO();
        String serviceResponse = "Password reset successfully.";

        when(authService.resetPassword(any(PasswordResetDTO.class))).thenReturn(serviceResponse);

        mockMvc.perform(patch("/api/auth/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(resetDTO)))
                .andExpect(status().isOk())
                .andExpect(content().string(serviceResponse));

        verify(authService).resetPassword(any(PasswordResetDTO.class));
    }

    @Test
    void sendPasswordResetEmail_ShouldReturnSuccessMessageAndOkStatus() throws Exception {
        String email = "student@eng.pdn.ac.lk";
        String serviceResponse = "Password reset link sent to " + email;

        when(authService.sendPasswordResetEmail(email)).thenReturn(serviceResponse);

        mockMvc.perform(get("/api/auth/forgot-password/{email}", email))
                .andExpect(status().isOk())
                .andExpect(content().string(serviceResponse));

        verify(authService).sendPasswordResetEmail(email);
    }
}