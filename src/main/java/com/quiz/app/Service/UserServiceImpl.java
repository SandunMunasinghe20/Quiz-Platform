package com.quiz.app.Service;

import com.quiz.app.DTO.AuthDTO;
import com.quiz.app.Entity.User;
import com.quiz.app.Exception.ResourceAlreadyExistException;
import com.quiz.app.Repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;


@Service
@Slf4j
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder bCryptPasswordEncoder;

    public UserServiceImpl(UserRepository userRepository, PasswordEncoder bCryptPasswordEncoder) {
        this.userRepository = userRepository;
        this.bCryptPasswordEncoder = bCryptPasswordEncoder;
    }

    @Override
    public String createUser(AuthDTO authDTO) {

        if (authDTO == null || authDTO.getEmail() == null || authDTO.getPassword() == null || authDTO.getRole() == null)
            throw new IllegalArgumentException("Required Data Missing");

        if (!authDTO.getRole().equals("student") && !authDTO.getRole().equals("teacher"))
            throw new IllegalArgumentException("Incorrect User Role.");


        boolean isAlreadyExist = userRepository.existsByEmail(authDTO.getEmail());

        if (isAlreadyExist)
            throw new ResourceAlreadyExistException("User Account Already Exist with This Email.");


        User student = User.builder()
                .email(authDTO.getEmail())
                .password(bCryptPasswordEncoder.encode(authDTO.getPassword()))
                .role(authDTO.getRole())
                .build();

        userRepository.save(student);
        return "User Created Successfully";
    }
}
