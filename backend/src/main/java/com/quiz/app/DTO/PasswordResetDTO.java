package com.quiz.app.DTO;


import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class PasswordResetDTO {

    private String password;
    private String confirmPassword;
    private String token;

    private String email;
}
