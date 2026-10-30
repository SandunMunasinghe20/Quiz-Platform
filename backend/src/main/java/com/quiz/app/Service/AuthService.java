package com.quiz.app.Service;

import com.quiz.app.DTO.AuthDTO;
import com.quiz.app.DTO.PasswordResetDTO;

public interface AuthService {
    String[] login(AuthDTO authDTO);

    boolean verifyEmail(String token);

    String resetPassword(PasswordResetDTO passwordResetDTO);

    String sendPasswordResetEmail(String email);
}
