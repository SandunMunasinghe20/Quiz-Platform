package com.quiz.app.Service;

import com.quiz.app.DTO.AuthDTO;
import com.quiz.app.Entity.User;
import com.quiz.app.Exception.ResourceNotFoundException;
import com.quiz.app.Repository.UserRepository;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.SignatureAlgorithm;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    @Value("${jwt.secret}")
    public String secret;

    private PasswordEncoder passwordEncoder;

    public AuthServiceImpl(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }


    @Override
    public String[] login(AuthDTO authDTO) {

        if (authDTO == null || authDTO.getEmail() == null || authDTO.getPassword() == null)
            throw new IllegalArgumentException("Required Data Missing");

        User user = userRepository.findByEmail(authDTO.getEmail()).orElseThrow(
                () -> new ResourceNotFoundException("User Not Found With This Email.")
        );

        if (!passwordEncoder.matches(authDTO.getPassword(), user.getPassword()))
            throw new BadCredentialsException("Invalid password");

        return new String[] {
                generateJwtToken(user.getId()),
                String.valueOf(user.getRole())
        };

    }

    private String generateJwtToken(Long userId) {
        long nowMillis = System.currentTimeMillis();
        long expirationMillis = nowMillis + (1000 * 60 * 120); // 2h

        return Jwts.builder()
                .subject(String.valueOf(userId))
                .issuedAt(new Date(nowMillis))
                .expiration(new Date(expirationMillis))
                .signWith(getSignKey(), SignatureAlgorithm.HS512)
                .compact();
    }

    private SecretKey getSignKey() {
        byte[] keyBytes = Decoders.BASE64URL.decode(secret);
        return Keys.hmacShaKeyFor(keyBytes);
    }


}
