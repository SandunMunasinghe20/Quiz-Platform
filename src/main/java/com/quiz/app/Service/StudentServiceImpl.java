package com.quiz.app.Service;

import com.quiz.app.DTO.AuthDTO;
import org.springframework.stereotype.Service;


@Service
public class AuthServiceImpl implements AuthService {
    @Override
    public String login(AuthDTO authDTO) {
        return "login successful";
    }

    @Override
    public String createUser(AuthDTO authDTO) {

        if (authDTO == null )
            throw new IllegalArgumentException("AuthDTO Missing");

        return "User Created Successfully";
    }
}
