package com.quiz.app.Service;

import com.quiz.app.DTO.AuthDTO;

public interface AuthService {

    public String login(AuthDTO authDTO);
    public String createUser(AuthDTO authDTO);
}
