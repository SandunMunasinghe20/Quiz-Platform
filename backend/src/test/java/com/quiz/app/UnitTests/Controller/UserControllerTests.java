package com.quiz.app.UnitTests.Controller;

import com.quiz.app.Controller.UserController;
import com.quiz.app.DTO.AuthDTO;
import com.quiz.app.Service.UserService;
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
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(UserController.class)
@AutoConfigureMockMvc(addFilters = false)
public class UserControllerTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private UserService userService;

    @Test
    void createUserAccountSuccessfully() throws Exception {
        AuthDTO authDTO = new AuthDTO();
        String expectedMessage = "User Created Successfully. Please check your email to verify your account.";

        when(userService.createUser(any(AuthDTO.class))).thenReturn(expectedMessage);

        mockMvc.perform(post("/api/createUser")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(authDTO)))
                .andExpect(status().isOk())
                .andExpect(content().string(expectedMessage));

        verify(userService).createUser(any(AuthDTO.class));
    }

    @Test
    void sendEmailVerificationEmail_ShouldReturnSuccessMessage() throws Exception {
        String email = "student@eng.pdn.ac.lk";
        String expectedMessage = "Verification email sent to " + email;

        when(userService.sendEmailVerificationEmail(email)).thenReturn(expectedMessage);

        mockMvc.perform(get("/api/verify/{email}", email))
                .andExpect(status().isOk())
                .andExpect(content().string(expectedMessage));

        verify(userService).sendEmailVerificationEmail(email);
    }
}