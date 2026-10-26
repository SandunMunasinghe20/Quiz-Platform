package com.quiz.app.Service;

import com.quiz.app.DTO.AuthDTO;

public interface AuthService {
    String[] login(AuthDTO authDTO);

    boolean verifyEmail(String token);

}
