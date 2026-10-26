package com.quiz.app.Service;

import com.quiz.app.DTO.AuthDTO;

public interface UserService {

    String createUser(AuthDTO authDTO);

    String sendEmailVerificationEmail(String email);
}
